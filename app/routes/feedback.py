from flask import Blueprint, request, jsonify
from sqlalchemy import func
from app import db
from app.models import CustomerFeedback, Ticket, AgentDetail
from app.utils.auth_helpers import token_required, admin_required
from app.utils.audit import log_activity

feedback_bp = Blueprint('feedback', __name__)

@feedback_bp.route('/feedback', methods=['POST'])
@token_required
def submit_feedback(current_user):
    data = request.get_json() or {}
    ticket_id = data.get('ticket_id')
    rating = data.get('rating')
    message = data.get('message', '').strip()
    
    if not ticket_id or rating is None:
        return jsonify({'message': 'Ticket ID and rating (1-5) are required.'}), 400
        
    try:
        rating = int(rating)
        if rating < 1 or rating > 5:
            return jsonify({'message': 'Rating must be an integer between 1 and 5.'}), 400
    except ValueError:
        return jsonify({'message': 'Rating must be a valid integer.'}), 400
        
    ticket = Ticket.query.get_or_404(ticket_id)
    
    # Check permissions
    if ticket.customer_id != current_user.id:
        return jsonify({'message': 'You can only provide feedback for your own tickets.'}), 403
        
    # Check ticket status (must be resolved or closed to submit feedback)
    if ticket.status not in ['Resolved', 'Closed']:
        return jsonify({'message': 'Feedback can only be provided for resolved or closed tickets.'}), 400
        
    # Check if feedback already exists
    existing_feedback = CustomerFeedback.query.filter_by(ticket_id=ticket.id).first()
    if existing_feedback:
        return jsonify({'message': 'Feedback has already been submitted for this ticket.'}), 400
        
    try:
        feedback = CustomerFeedback(
            ticket_id=ticket.id,
            rating=rating,
            message=message
        )
        db.session.add(feedback)
        db.session.commit()
        
        # If the ticket is resolved, auto-close it when feedback is submitted
        if ticket.status == 'Resolved':
            ticket.status = 'Closed'
            
        db.session.commit()
        
        # Recalculate Agent Rating
        if ticket.assigned_agent_id:
            # Get agent detail record
            agent_detail = AgentDetail.query.filter_by(user_id=ticket.assigned_agent_id).first()
            if agent_detail:
                # Average all feedback ratings for tickets assigned to this agent
                avg_rating = db.session.query(func.avg(CustomerFeedback.rating))\
                    .join(Ticket, Ticket.id == CustomerFeedback.ticket_id)\
                    .filter(Ticket.assigned_agent_id == ticket.assigned_agent_id).scalar()
                
                if avg_rating is not None:
                    agent_detail.rating = round(float(avg_rating), 2)
                    db.session.commit()
                    
        log_activity(current_user.id, 'Submit Feedback', f"Submitted feedback for ticket {ticket.ticket_number} (Rating: {rating}).")
        
        return jsonify({'message': 'Thank you! Your feedback has been submitted successfully.', 'feedback': feedback.to_dict()}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to submit feedback: {str(e)}'}), 500


@feedback_bp.route('/feedback', methods=['GET'])
@admin_required
def get_feedback_list(current_user):
    feedback_list = CustomerFeedback.query.order_by(CustomerFeedback.created_at.desc()).all()
    return jsonify([f.to_dict() for f in feedback_list]), 200
