from datetime import datetime, timedelta, timezone
from flask import Blueprint, jsonify
from sqlalchemy import func
from app import db
from app.models import Ticket, User, AgentDetail, Category, Priority, CustomerFeedback
from app.utils.auth_helpers import token_required

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/dashboard', methods=['GET'])
@token_required
def get_dashboard_stats(current_user):
    """
    Computes dashboard counts, lists, and chart analytics based on the user's role.
    """
    role = current_user.role
    
    if role == 'customer':
        # --- Customer Dashboard Data ---
        total = Ticket.query.filter_by(customer_id=current_user.id).count()
        open_tkts = Ticket.query.filter_by(customer_id=current_user.id, status='Open').count()
        in_progress = Ticket.query.filter_by(customer_id=current_user.id, status='In Progress').count()
        resolved = Ticket.query.filter_by(customer_id=current_user.id, status='Resolved').count()
        closed = Ticket.query.filter_by(customer_id=current_user.id, status='Closed').count()
        
        recent = Ticket.query.filter_by(customer_id=current_user.id)\
            .order_by(Ticket.created_at.desc()).limit(5).all()
            
        return jsonify({
            'cards': {
                'total': total,
                'open': open_tkts,
                'in_progress': in_progress,
                'resolved': resolved,
                'closed': closed
            },
            'recent_tickets': [t.to_dict() for t in recent]
        }), 200
        
    elif role == 'agent':
        # --- Agent Dashboard Data ---
        assigned = Ticket.query.filter_by(assigned_agent_id=current_user.id).count()
        pending = Ticket.query.filter_by(assigned_agent_id=current_user.id)\
            .filter(Ticket.status.in_(['Open', 'Assigned', 'In Progress'])).count()
        resolved = Ticket.query.filter_by(assigned_agent_id=current_user.id, status='Resolved').count()
        
        # Count active tickets assigned to agent that have Critical priority
        critical = Ticket.query.filter_by(assigned_agent_id=current_user.id)\
            .join(Priority).filter(Priority.name == 'Critical')\
            .filter(Ticket.status.in_(['Open', 'Assigned', 'In Progress'])).count()
            
        recent = Ticket.query.filter_by(assigned_agent_id=current_user.id)\
            .order_by(Ticket.created_at.desc()).limit(5).all()
            
        # Agent rating
        agent_detail = AgentDetail.query.filter_by(user_id=current_user.id).first()
        rating = agent_detail.rating if agent_detail else 5.0
        
        return jsonify({
            'cards': {
                'assigned': assigned,
                'pending': pending,
                'resolved': resolved,
                'critical': critical,
                'rating': rating
            },
            'recent_tickets': [t.to_dict() for t in recent]
        }), 200
        
    elif role == 'admin':
        # --- Admin Dashboard Data ---
        total_users = User.query.filter(User.role != 'admin').count()
        total_agents = User.query.filter_by(role='agent').count()
        
        # Database counts
        total_tickets = Ticket.query.count()
        open_tickets = Ticket.query.filter(Ticket.status.in_(['Open', 'Pending', 'Assigned'])).count()
        in_progress_tickets = Ticket.query.filter_by(status='In Progress').count()
        closed_tickets = Ticket.query.filter(Ticket.status.in_(['Resolved', 'Closed'])).count()
        
        # Priority distribution (exact database counts)
        prio_counts = db.session.query(Priority.name, func.count(Ticket.id))\
            .outerjoin(Ticket).group_by(Priority.name).all()
        priority_dist = {name: count for name, count in prio_counts}
        
        # Make sure all priority keys are present in the response
        for k in ['Low', 'Medium', 'High', 'Critical']:
            if k not in priority_dist:
                priority_dist[k] = 0
        
        # Resolution Rate (Resolved + Closed) / Total
        resolution_rate = round((closed_tickets / total_tickets) * 100, 1) if total_tickets > 0 else 0.0
            
        # Ticket Trend Analysis: Last 7 days
        days = []
        open_trend = []
        in_progress_trend = []
        closed_trend = []
        
        for i in range(6, -1, -1):
            day = datetime.now() - timedelta(days=i)
            day_str = day.strftime("%Y-%m-%d")
            
            # DB Counts for this day
            cnt_open = db.session.query(func.count(Ticket.id)).filter(
                func.strftime('%Y-%m-%d', Ticket.created_at) == day_str,
                Ticket.status.in_(['Open', 'Pending', 'Assigned'])
            ).scalar() or 0
            
            cnt_ip = db.session.query(func.count(Ticket.id)).filter(
                func.strftime('%Y-%m-%d', Ticket.created_at) == day_str,
                Ticket.status == 'In Progress'
            ).scalar() or 0
            
            cnt_closed = db.session.query(func.count(Ticket.id)).filter(
                func.strftime('%Y-%m-%d', Ticket.created_at) == day_str,
                Ticket.status.in_(['Resolved', 'Closed'])
            ).scalar() or 0
            
            days.append(day.strftime("%b %d"))
            open_trend.append(cnt_open)
            in_progress_trend.append(cnt_ip)
            closed_trend.append(cnt_closed)
            
        # Customer satisfaction rating distribution
        cf_avg = db.session.query(func.avg(CustomerFeedback.rating)).scalar()
        avg_satisfaction = round(float(cf_avg), 1) if cf_avg is not None else 5.0
        
        # Agent performance rating summary (exact database counts)
        agents = User.query.filter_by(role='agent', is_active=True).all()
        agent_performance = []
        for a in agents:
            closed_cnt = Ticket.query.filter_by(assigned_agent_id=a.id, status='Closed').count()
            rating = a.agent_detail.rating if a.agent_detail else 5.0
            agent_performance.append({
                'username': a.username,
                'rating': rating,
                'resolved_tickets': closed_cnt
            })
            
        # Sort agent performance by resolved_tickets descending
        agent_performance = sorted(agent_performance, key=lambda x: x['resolved_tickets'], reverse=True)[:5]
        
        # Recent tickets
        recent = Ticket.query.order_by(Ticket.created_at.desc()).limit(10).all()
        
        return jsonify({
            'cards': {
                'total_users': total_users,
                'total_agents': total_agents,
                'total_tickets': total_tickets,
                'open_tickets': open_tickets,
                'in_progress_tickets': in_progress_tickets,
                'closed_tickets': closed_tickets,
                'resolution_rate': resolution_rate,
                'avg_satisfaction': avg_satisfaction
            },
            'charts': {
                'priority_distribution': priority_dist,
                'trends': {
                    'labels': days,
                    'open': open_trend,
                    'in_progress': in_progress_trend,
                    'closed': closed_trend
                },
                'agent_performance': agent_performance
            },
            'recent_tickets': [t.to_dict() for t in recent]
        }), 200
        
    return jsonify({'message': 'Invalid role.'}), 400
