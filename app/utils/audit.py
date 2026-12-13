from flask import request
from app import db
from app.models import ActivityLog

def log_activity(user_id, action, details):
    """
    Logs an admin or user activity.
    """
    try:
        ip_address = request.headers.get('X-Forwarded-For', request.remote_addr)
        if ip_address and ',' in ip_address:
            ip_address = ip_address.split(',')[0].strip()
            
        log = ActivityLog(
            user_id=user_id,
            action=action,
            details=details,
            ip_address=ip_address
        )
        db.session.add(log)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        # Fallback to standard logging if db write fails (e.g. during test setup)
        print(f"Failed to log activity: {e}")
