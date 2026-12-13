from datetime import datetime, timezone
import os
import secrets
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app import db
from app.models import Ticket, TicketComment, TicketHistory, Attachment, User, Category, Priority, Department
from app.utils.auth_helpers import token_required, staff_required, admin_required
from app.utils.audit import log_activity
from app.utils.notifications import create_notification

tickets_bp = Blueprint('tickets', __name__)

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in current_app.config.get('ALLOWED_EXTENSIONS', set())

def generate_ticket_number():
    date_str = datetime.now().strftime("%Y%m%d")
    random_str = secrets.token_hex(3).upper()
    return f"TKT-{date_str}-{random_str}"


@tickets_bp.route('/tickets', methods=['GET'])
@token_required
def get_tickets(current_user):
    # Base query
    query = Ticket.query
    
    # Role-based access control filters
    if current_user.role == 'customer':
        query = query.filter_by(customer_id=current_user.id)
    elif current_user.role == 'agent':
        # Agents can see tickets assigned to them, or unassigned in their department
        from app.models import AgentDetail
        agent_detail = AgentDetail.query.filter_by(user_id=current_user.id).first()
        if agent_detail and agent_detail.department_id:
            query = query.filter(
                (Ticket.assigned_agent_id == current_user.id) | 
                ((Ticket.department_id == agent_detail.department_id) & (Ticket.assigned_agent_id == None)) |
                (Ticket.status == 'Open')
            )
        else:
            query = query.filter((Ticket.assigned_agent_id == current_user.id) | (Ticket.status == 'Open'))
            
    # Apply query filters from parameters
    status = request.args.get('status')
    priority = request.args.get('priority')
    category = request.args.get('category')
    department = request.args.get('department')
    
    if status:
        query = query.filter(Ticket.status.ilike(status))
    if priority:
        query = query.join(Priority).filter(Priority.name.ilike(priority))
    if category:
        query = query.join(Category).filter(Category.name.ilike(category))
    if department:
        query = query.join(Department).filter(Department.name.ilike(department))
        
    tickets = query.order_by(Ticket.created_at.desc()).all()
    return jsonify([ticket.to_dict() for ticket in tickets]), 200


@tickets_bp.route('/tickets', methods=['POST'])
@token_required
def create_ticket(current_user):
    # Form data or JSON
    # Tickets can be created with application/json or multipart/form-data for attachments
    subject = request.form.get('subject') or request.json.get('subject') if request.is_json else request.form.get('subject')
    description = request.form.get('description') or request.json.get('description') if request.is_json else request.form.get('description')
    category_id = request.form.get('category_id') or request.json.get('category_id') if request.is_json else request.form.get('category_id')
    priority_id = request.form.get('priority_id') or request.json.get('priority_id') if request.is_json else request.form.get('priority_id')
    department_id = request.form.get('department_id') or request.json.get('department_id') if request.is_json else request.form.get('department_id')
    
    if not subject or not description or not category_id or not priority_id:
        return jsonify({'message': 'Subject, description, category, and priority are required.'}), 400
        
    # Verify categories and priorities exist
    cat = Category.query.get(category_id)
    prio = Priority.query.get(priority_id)
    if not cat or not prio:
        return jsonify({'message': 'Invalid category or priority ID.'}), 400
        
    try:
        ticket_num = generate_ticket_number()
        ticket = Ticket(
            ticket_number=ticket_num,
            subject=subject,
            description=description,
            category_id=category_id,
            priority_id=priority_id,
            department_id=department_id if department_id else None,
            customer_id=current_user.id,
            status='Open'
        )
        db.session.add(ticket)
        db.session.commit()
        
        # Log History
        history = TicketHistory(
            ticket_id=ticket.id,
            user_id=current_user.id,
            action='Ticket Created',
            details=f"Ticket {ticket_num} was created by customer {current_user.username}."
        )
        db.session.add(history)
        
        # Handle file uploads if sent via multipart/form-data
        if 'attachments' in request.files:
            files = request.files.getlist('attachments')
            for file in files:
                if file and file.filename != '' and allowed_file(file.filename):
                    filename = secure_filename(file.filename)
                    # Add unique hash to prevent duplicate filenames
                    filename = f"{secrets.token_hex(8)}_{filename}"
                    file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                    file.save(file_path)
                    
                    # Get size
                    file_size = os.path.getsize(file_path)
                    
                    att = Attachment(
                        ticket_id=ticket.id,
                        file_name=file.filename,
                        file_path=f"uploads/{filename}", # Relative path to serve in static
                        file_type=file.content_type or 'application/octet-stream',
                        file_size=file_size
                    )
                    db.session.add(att)
                    
        db.session.commit()
        log_activity(current_user.id, 'Create Ticket', f"Created ticket {ticket_num}.")
        
        # Notify admins and customer
        create_notification(
            user_id=current_user.id,
            title="Ticket Created Successfully",
            message=f"Your ticket {ticket_num} was submitted.",
            notif_type="ticket_created",
            recipient_email=current_user.email
        )
        
        # Notify Admin Users
        admins = User.query.filter_by(role='admin', is_active=True).all()
        for admin in admins:
            create_notification(
                user_id=admin.id,
                title="New Ticket Submitted",
                message=f"Ticket {ticket_num} submitted by {current_user.username}.",
                notif_type="ticket_created_admin"
            )
            
        return jsonify({'message': 'Ticket created successfully.', 'ticket': ticket.to_dict()}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create ticket: {str(e)}'}), 500


@tickets_bp.route('/tickets/<int:id>', methods=['GET'])
@token_required
def get_ticket_details(current_user, id):
    ticket = Ticket.query.get_or_404(id)
    
    # Check permissions
    if current_user.role == 'customer' and ticket.customer_id != current_user.id:
        return jsonify({'message': 'Access denied.'}), 403
        
    # Build complete ticket details structure
    data = ticket.to_dict()
    data['attachments'] = [a.to_dict() for a in ticket.attachments]
    
    # Comments filter: internal comments are staff only
    comments = TicketComment.query.filter_by(ticket_id=ticket.id)
    if current_user.role not in ['agent', 'admin']:
        comments = comments.filter_by(is_internal=False)
    data['comments'] = [c.to_dict() for c in comments.order_by(TicketComment.created_at.asc()).all()]
    
    # History
    sorted_history = sorted(ticket.history, key=lambda h: h.created_at)
    data['history'] = [h.to_dict() for h in sorted_history]
    
    return jsonify(data), 200


@tickets_bp.route('/tickets/<int:id>', methods=['PUT'])
@token_required
def update_ticket(current_user, id):
    ticket = Ticket.query.get_or_404(id)
    
    # Check general permission
    if current_user.role == 'customer' and ticket.customer_id != current_user.id:
        return jsonify({'message': 'Access denied.'}), 403
        
    data = request.get_json() or {}
    
    # Customers can only close/cancel or modify description if it's still open
    # Agents/Admins can modify status, priority, department, assigned agent
    
    old_status = ticket.status
    old_priority_id = ticket.priority_id
    old_agent_id = ticket.assigned_agent_id
    old_department_id = ticket.department_id
    
    try:
        history_details = []
        
        # 1. Update Status
        if 'status' in data:
            new_status = data['status']
            valid_statuses = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed']
            if new_status not in valid_statuses:
                return jsonify({'message': 'Invalid ticket status.'}), 400
                
            # Customer can only change status to "Closed" (accept resolution)
            if current_user.role == 'customer' and new_status != 'Closed':
                return jsonify({'message': 'Customers can only close resolved tickets.'}), 403
                
            if old_status != new_status:
                ticket.status = new_status
                history_details.append(f"Status changed from '{old_status}' to '{new_status}'")
                
                # Create specific notifications
                if new_status == 'Assigned':
                    create_notification(
                        user_id=ticket.customer_id,
                        title="Ticket Assigned",
                        message=f"Your ticket {ticket.ticket_number} has been assigned to an agent.",
                        notif_type="ticket_assigned",
                        recipient_email=ticket.customer.email
                    )
                elif new_status == 'In Progress':
                    create_notification(
                        user_id=ticket.customer_id,
                        title="Ticket In Progress",
                        message=f"Agent is now working on ticket {ticket.ticket_number}.",
                        notif_type="ticket_in_progress"
                    )
                elif new_status == 'Resolved':
                    create_notification(
                        user_id=ticket.customer_id,
                        title="Ticket Resolved",
                        message=f"Ticket {ticket.ticket_number} was marked as resolved. Please provide feedback.",
                        notif_type="ticket_resolved",
                        recipient_email=ticket.customer.email
                    )
                elif new_status == 'Closed':
                    create_notification(
                        user_id=ticket.customer_id,
                        title="Ticket Closed",
                        message=f"Ticket {ticket.ticket_number} is now closed.",
                        notif_type="ticket_closed"
                    )
                    
        # 2. Update Priority (Staff/Admins only)
        if 'priority_id' in data and current_user.role in ['agent', 'admin']:
            new_prio_id = int(data['priority_id'])
            prio = Priority.query.get(new_prio_id)
            if not prio:
                return jsonify({'message': 'Invalid priority ID.'}), 400
            if old_priority_id != new_prio_id:
                ticket.priority_id = new_prio_id
                old_prio_name = Priority.query.get(old_priority_id).name if old_priority_id else 'None'
                history_details.append(f"Priority changed from '{old_prio_name}' to '{prio.name}'")
                
        # 3. Update Category (Staff/Admins only)
        if 'category_id' in data and current_user.role in ['agent', 'admin']:
            new_cat_id = int(data['category_id'])
            cat = Category.query.get(new_cat_id)
            if not cat:
                return jsonify({'message': 'Invalid category ID.'}), 400
            if ticket.category_id != new_cat_id:
                old_cat_name = Category.query.get(ticket.category_id).name if ticket.category_id else 'None'
                ticket.category_id = new_cat_id
                history_details.append(f"Category changed from '{old_cat_name}' to '{cat.name}'")
                
        # 4. Update Assignment (Admins / Agents accepting)
        if 'assigned_agent_id' in data and current_user.role in ['agent', 'admin']:
            new_agent_id = data['assigned_agent_id']
            if new_agent_id:
                new_agent = User.query.filter_by(id=new_agent_id, role='agent').first()
                if not new_agent:
                    return jsonify({'message': 'Selected user is not an agent.'}), 400
                if old_agent_id != new_agent.id:
                    ticket.assigned_agent_id = new_agent.id
                    # Automatically change status to Assigned if currently Open
                    if ticket.status == 'Open':
                        ticket.status = 'Assigned'
                        history_details.append("Status changed to 'Assigned'")
                    old_agent_name = User.query.get(old_agent_id).username if old_agent_id else 'Unassigned'
                    history_details.append(f"Assigned agent changed from '{old_agent_name}' to '{new_agent.username}'")
                    
                    # Notify assigned agent
                    create_notification(
                        user_id=new_agent.id,
                        title="Ticket Assigned to You",
                        message=f"Ticket {ticket.ticket_number} has been assigned to you.",
                        notif_type="ticket_assigned_agent",
                        recipient_email=new_agent.email
                    )
            else:
                if old_agent_id:
                    ticket.assigned_agent_id = None
                    old_agent_name = User.query.get(old_agent_id).username
                    history_details.append(f"Agent unassigned (was '{old_agent_name}')")
                    
        # 5. Update Department (Admins only)
        if 'department_id' in data and current_user.role == 'admin':
            new_dept_id = data['department_id']
            if new_dept_id:
                dept = Department.query.get(new_dept_id)
                if not dept:
                    return jsonify({'message': 'Invalid department ID.'}), 400
                if old_department_id != new_dept_id:
                    ticket.department_id = new_dept_id
                    old_dept_name = Department.query.get(old_department_id).name if old_department_id else 'Unassigned'
                    history_details.append(f"Department changed from '{old_dept_name}' to '{dept.name}'")
            else:
                if old_department_id:
                    ticket.department_id = None
                    old_dept_name = Department.query.get(old_department_id).name
                    history_details.append(f"Department removed (was '{old_dept_name}')")
                    
        # Write history records
        if history_details:
            db.session.add(TicketHistory(
                ticket_id=ticket.id,
                user_id=current_user.id,
                action='Ticket Updated',
                details=" | ".join(history_details)
            ))
            ticket.updated_at = datetime.now(timezone.utc)
            db.session.commit()
            log_activity(current_user.id, 'Update Ticket', f"Updated ticket {ticket.ticket_number}: {', '.join(history_details)}.")
            
        return jsonify({'message': 'Ticket updated successfully.', 'ticket': ticket.to_dict()}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to update ticket: {str(e)}'}), 500


@tickets_bp.route('/tickets/<int:id>', methods=['DELETE'])
@admin_required
def delete_ticket(current_user, id):
    ticket = Ticket.query.get_or_404(id)
    try:
        # Delete attachments physically from uploads folder
        for attachment in ticket.attachments:
            physical_path = os.path.join(current_app.config['BASE_DIR'], 'app', 'static', attachment.file_path)
            if os.path.exists(physical_path):
                os.remove(physical_path)
                
        ticket_num = ticket.ticket_number
        db.session.delete(ticket)
        db.session.commit()
        
        log_activity(current_user.id, 'Delete Ticket', f"Deleted ticket {ticket_num}.")
        return jsonify({'message': f'Ticket {ticket_num} deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete ticket: {str(e)}'}), 500


# Comments routes
@tickets_bp.route('/tickets/<int:id>/comments', methods=['POST'])
@token_required
def add_comment(current_user, id):
    ticket = Ticket.query.get_or_404(id)
    
    # Validate permission
    if current_user.role == 'customer' and ticket.customer_id != current_user.id:
        return jsonify({'message': 'Access denied.'}), 403
        
    data = request.get_json() or {}
    comment_text = data.get('comment_text', '').strip()
    is_internal = data.get('is_internal', False)
    
    if not comment_text:
        return jsonify({'message': 'Comment text is required.'}), 400
        
    # Customer cannot make internal notes
    if current_user.role == 'customer' and is_internal:
        return jsonify({'message': 'Customers cannot add internal notes.'}), 403
        
    try:
        comment = TicketComment(
            ticket_id=ticket.id,
            user_id=current_user.id,
            comment_text=comment_text,
            is_internal=is_internal
        )
        db.session.add(comment)
        
        # Add history entry
        details = "Added a comment" + (" (Internal Note)" if is_internal else "")
        db.session.add(TicketHistory(
            ticket_id=ticket.id,
            user_id=current_user.id,
            action='Comment Added',
            details=details
        ))
        
        db.session.commit()
        log_activity(current_user.id, 'Add Comment', f"Added comment to ticket {ticket.ticket_number}.")
        
        # Notify relevant parties (emails, notifications)
        # Notify customer if comment is public and made by staff
        if not is_internal and current_user.role != 'customer':
            create_notification(
                user_id=ticket.customer_id,
                title="New Comment on Your Ticket",
                message=f"Agent {current_user.username} commented on {ticket.ticket_number}.",
                notif_type="new_comment",
                recipient_email=ticket.customer.email
            )
            
        # Notify assigned agent if comment is by customer
        if current_user.role == 'customer' and ticket.assigned_agent_id:
            create_notification(
                user_id=ticket.assigned_agent_id,
                title="Customer Commented on Ticket",
                message=f"Customer {current_user.username} commented on {ticket.ticket_number}.",
                notif_type="new_comment_agent",
                recipient_email=ticket.assigned_agent.email
            )
            
        return jsonify({'message': 'Comment added successfully.', 'comment': comment.to_dict()}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to add comment: {str(e)}'}), 500


@tickets_bp.route('/tickets/<int:id>/attachments', methods=['POST'])
@token_required
def add_attachment(current_user, id):
    ticket = Ticket.query.get_or_404(id)
    
    # Check permissions
    if current_user.role == 'customer' and ticket.customer_id != current_user.id:
        return jsonify({'message': 'Access denied.'}), 403
        
    if 'attachment' not in request.files:
        return jsonify({'message': 'No attachment file provided.'}), 400
        
    file = request.files['attachment']
    if file.filename == '':
        return jsonify({'message': 'No filename.'}), 400
        
    if not allowed_file(file.filename):
        return jsonify({'message': 'File type not allowed.'}), 400
        
    try:
        filename = secure_filename(file.filename)
        filename = f"{secrets.token_hex(8)}_{filename}"
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        file_size = os.path.getsize(file_path)
        
        att = Attachment(
            ticket_id=ticket.id,
            file_name=file.filename,
            file_path=f"uploads/{filename}",
            file_type=file.content_type or 'application/octet-stream',
            file_size=file_size
        )
        db.session.add(att)
        
        # Record in history
        db.session.add(TicketHistory(
            ticket_id=ticket.id,
            user_id=current_user.id,
            action='Attachment Uploaded',
            details=f"Uploaded file '{file.filename}'."
        ))
        
        db.session.commit()
        log_activity(current_user.id, 'Upload Attachment', f"Uploaded file {file.filename} to ticket {ticket.ticket_number}.")
        
        return jsonify({'message': 'File uploaded successfully.', 'attachment': att.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Upload failed: {str(e)}'}), 500
