import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import threading
import os
from flask import current_app
from app import db
from app.models import Notification, Setting

def get_smtp_settings():
    """
    Retrieves SMTP settings, prioritizing environment variables (.env)
    and falling back to database settings.
    """
    env_host = os.environ.get('MAIL_SERVER')
    env_port = os.environ.get('MAIL_PORT')
    env_user = os.environ.get('MAIL_USERNAME')
    env_pass = os.environ.get('MAIL_PASSWORD')
    env_sender = os.environ.get('MAIL_DEFAULT_SENDER')
    
    if env_host and env_user and env_pass:
        return {
            'smtp_host': env_host,
            'smtp_port': env_port or '587',
            'smtp_username': env_user,
            'smtp_password': env_pass,
            'sender_email': env_sender or 'noreply@supportsystem.local'
        }
        
    # Fallback to Database Settings
    smtp_keys = ['smtp_host', 'smtp_port', 'smtp_username', 'smtp_password', 'sender_email']
    settings = Setting.query.filter(Setting.key.in_(smtp_keys)).all()
    return {s.key: s.value for s in settings}

def send_async_email(app_context, to_email, subject, body, smtp_settings):
    """
    Sends email in a background thread using SMTP settings.
    """
    try:
        host = smtp_settings.get('smtp_host')
        port = int(smtp_settings.get('smtp_port', 587))
        user = smtp_settings.get('smtp_username')
        password = smtp_settings.get('smtp_password')
        sender = smtp_settings.get('sender_email', 'noreply@supportsystem.local')
        
        if not host or not user or not password:
            print(f"[SMTP Mock] Sending email to {to_email} (SMTP unconfigured or partial config):\nSubject: {subject}\nBody: {body}\n")
            return
            
        msg = MIMEMultipart()
        msg['From'] = sender
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'html'))
        
        # Connect to SMTP server
        server = smtplib.SMTP(host, port, timeout=10)
        server.starttls()
        server.login(user, password)
        server.sendmail(sender, to_email, msg.as_string())
        server.quit()
        print(f"[SMTP Success] Sent notification email to {to_email}")
    except Exception as e:
        print(f"[SMTP Error] Failed to send email to {to_email}: {e}")

def create_notification(user_id, title, message, notif_type, email_subject=None, email_body=None, recipient_email=None):
    """
    Creates a database notification and triggers an email if recipient_email is provided.
    """
    try:
        # 1. Save DB notification
        notification = Notification(
            user_id=user_id,
            title=title,
            message=message,
            type=notif_type,
            is_read=False
        )
        db.session.add(notification)
        db.session.commit()
        
        # 2. Trigger Email notification in background if configured and requested
        if recipient_email:
            # Fetch SMTP Settings
            smtp_settings = get_smtp_settings()
            
            subject = email_subject or title
            body = email_body or f"<p>{message}</p>"
            
            # Start background thread
            app = current_app._get_current_object()
            threading.Thread(
                target=send_async_email,
                args=(app.app_context(), recipient_email, subject, body, smtp_settings)
            ).start()
            
    except Exception as e:
        db.session.rollback()
        print(f"Failed to create notification: {e}")
