from datetime import datetime, timedelta, timezone
import secrets
from flask import Blueprint, request, jsonify
from app import db
from app.models import User, PasswordResetToken, EmailVerificationToken, UserSession, Setting
from app.utils.auth_helpers import generate_token, token_required
from app.utils.audit import log_activity
from app.utils.notifications import create_notification
import os
import time
import hmac
import hashlib
import struct
import base64
import urllib.parse

def generate_totp_secret():
    return base64.b32encode(os.urandom(10)).decode('utf-8')

def get_totp_token(secret, time_step=None):
    if time_step is None:
        time_step = int(time.time() // 30)
    missing_padding = len(secret) % 8
    if missing_padding:
        secret += '=' * (8 - missing_padding)
    key = base64.b32decode(secret, True)
    msg = struct.pack(">Q", time_step)
    hs = hmac.new(key, msg, hashlib.sha1).digest()
    offset = hs[-1] & 0xf
    code = ((struct.unpack(">I", hs[offset:offset+4])[0] & 0x7fffffff) % 1000000)
    return f"{code:06d}"

def verify_totp_token(secret, token, window=1):
    try:
        token = str(token).strip()
        if len(token) != 6 or not token.isdigit():
            return False
        current_step = int(time.time() // 30)
        for i in range(-window, window + 1):
            if get_totp_token(secret, current_step + i) == token:
                return True
        return False
    except Exception:
        return False

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    
    if not username or not email or not password:
        return jsonify({'message': 'Username, email, and password are required.'}), 400
        
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username is already taken.'}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email is already registered.'}), 400
        
    try:
        new_user = User(
            username=username,
            email=email,
            role='customer', # default registration is customer
            is_active=True,
            is_verified=False
        )
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        
        # Create verification token
        token = secrets.token_hex(32)
        verify_token = EmailVerificationToken(
            user_id=new_user.id,
            token=token,
            expires_at=datetime.now(timezone.utc) + timedelta(hours=24)
        )
        db.session.add(verify_token)
        db.session.commit()
        
        # Log activity
        log_activity(new_user.id, 'Register', f"User {username} registered successfully.")
        
        # Send Notification (both database & email verification link mock)
        verification_link = f"{request.host_url}verify-email?token={token}"
        email_body = f"""
        <h3>Welcome to Support System, {username}!</h3>
        <p>Please verify your email address by clicking the link below:</p>
        <p><a href="{verification_link}" style="padding:10px 20px; background:#4f46e5; color:white; text-decoration:none; border-radius:5px;">Verify Email</a></p>
        <p>If you did not request this, please ignore this email.</p>
        """
        create_notification(
            user_id=new_user.id,
            title="Welcome to Support System",
            message="Your account was created. Please verify your email.",
            notif_type="account_verification",
            email_subject="Verify Your Email Address",
            email_body=email_body,
            recipient_email=email
        )
        
        from app.utils.notifications import get_smtp_settings
        smtp_settings = get_smtp_settings()
        is_mock = not smtp_settings.get('smtp_username') or not smtp_settings.get('smtp_password')
        
        response_data = {
            'message': 'Registration successful! Verification email sent.',
            'user': new_user.to_dict()
        }
        if is_mock:
            response_data['dev_link'] = verification_link
            
        return jsonify(response_data), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Registration failed: {str(e)}'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    login_id = data.get('username', '').strip() # can be username or email
    password = data.get('password', '')
    
    if not login_id or not password:
        return jsonify({'message': 'Username/Email and password are required.'}), 400
        
    user = User.query.filter((User.username == login_id) | (User.email == login_id)).first()
    
    if not user or not user.check_password(password):
        log_activity(None, 'Failed Login', f"Failed login attempt for input: {login_id}")
        return jsonify({'message': 'Invalid username/email or password.'}), 401
        
    if not user.is_active:
        return jsonify({'message': 'Your account has been deactivated. Contact support.'}), 403
        
    if user.two_factor_enabled:
        return jsonify({
            'two_factor_required': True,
            'username': user.username,
            'message': 'Two-factor verification required.'
        }), 200
        
    # Create user session
    session_token = secrets.token_hex(64)
    session = UserSession(
        user_id=user.id,
        session_token=session_token,
        ip_address=request.remote_addr,
        user_agent=request.headers.get('User-Agent'),
        expires_at=datetime.now(timezone.utc) + timedelta(days=7)
    )
    db.session.add(session)
    db.session.commit()
    
    token = generate_token(user)
    log_activity(user.id, 'Login', f"User {user.username} logged in successfully.")
    
    return jsonify({
        'message': 'Login successful.',
        'token': token,
        'user': user.to_dict()
    }), 200


@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout(current_user):
    # Log session termination
    log_activity(current_user.id, 'Logout', f"User {current_user.username} logged out.")
    return jsonify({'message': 'Logged out successfully.'}), 200


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    email = data.get('email', '').strip()
    
    if not email:
        return jsonify({'message': 'Email address is required.'}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user:
        # Prevent user enumeration by sending generic success message
        return jsonify({'message': 'If the email exists, a reset link has been sent.'}), 200
        
    try:
        # Generate token
        token = secrets.token_hex(32)
        reset = PasswordResetToken(
            user_id=user.id,
            token=token,
            expires_at=datetime.now(timezone.utc) + timedelta(hours=1)
        )
        db.session.add(reset)
        db.session.commit()
        
        # Email link notification
        reset_link = f"{request.host_url}reset-password?token={token}"
        email_body = f"""
        <h3>Password Reset Request</h3>
        <p>We received a request to reset your password. Click the button below to set a new one:</p>
        <p><a href="{reset_link}" style="padding:10px 20px; background:#ef4444; color:white; text-decoration:none; border-radius:5px;">Reset Password</a></p>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this, please ignore this email.</p>
        """
        create_notification(
            user_id=user.id,
            title="Password Reset Request",
            message="Password reset request submitted.",
            notif_type="password_reset",
            email_subject="Password Reset Link",
            email_body=email_body,
            recipient_email=email
        )
        
        from app.utils.notifications import get_smtp_settings
        smtp_settings = get_smtp_settings()
        is_mock = not smtp_settings.get('smtp_username') or not smtp_settings.get('smtp_password')
        
        response_data = {
            'message': 'If the email exists, a reset link has been sent.'
        }
        if is_mock:
            response_data['dev_link'] = reset_link
            
        return jsonify(response_data), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to process reset: {str(e)}'}), 500


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json() or {}
    token = data.get('token', '')
    new_password = data.get('password', '')
    
    if not token or not new_password:
        return jsonify({'message': 'Token and new password are required.'}), 400
        
    reset_record = PasswordResetToken.query.filter_by(token=token).first()
    if not reset_record:
        return jsonify({'message': 'Invalid password reset token.'}), 400
        
    # Check expiration
    now = datetime.now(timezone.utc)
    record_expires = reset_record.expires_at.replace(tzinfo=timezone.utc) if reset_record.expires_at.tzinfo is None else reset_record.expires_at
    if record_expires < now:
        db.session.delete(reset_record)
        db.session.commit()
        return jsonify({'message': 'Token has expired.'}), 400
        
    try:
        user = User.query.get(reset_record.user_id)
        user.set_password(new_password)
        db.session.delete(reset_record)
        db.session.commit()
        
        log_activity(user.id, 'Reset Password', "Password reset completed successfully.")
        create_notification(
            user_id=user.id,
            title="Password Reset Successful",
            message="Your account password was updated.",
            notif_type="password_reset_success"
        )
        
        return jsonify({'message': 'Password has been reset successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Reset failed: {str(e)}'}), 500


@auth_bp.route('/verify-email-token', methods=['POST'])
def verify_email_token():
    data = request.get_json() or {}
    token = data.get('token', '')
    
    if not token:
        return jsonify({'message': 'Token is required.'}), 400
        
    verify_record = EmailVerificationToken.query.filter_by(token=token).first()
    if not verify_record:
        return jsonify({'message': 'Invalid verification token.'}), 400
        
    now = datetime.now(timezone.utc)
    record_expires = verify_record.expires_at.replace(tzinfo=timezone.utc) if verify_record.expires_at.tzinfo is None else verify_record.expires_at
    if record_expires < now:
        db.session.delete(verify_record)
        db.session.commit()
        return jsonify({'message': 'Verification token has expired.'}), 400
        
    try:
        user = User.query.get(verify_record.user_id)
        user.is_verified = True
        db.session.delete(verify_record)
        db.session.commit()
        
        log_activity(user.id, 'Verify Email', "Email verified successfully.")
        create_notification(
            user_id=user.id,
            title="Email Verified",
            message="Thank you! Your email is verified successfully.",
            notif_type="email_verified"
        )
        
        return jsonify({'message': 'Email verified successfully!'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Verification failed: {str(e)}'}), 500


@auth_bp.route('/2fa/setup', methods=['POST'])
@token_required
def setup_2fa(current_user):
    import os
    if current_user.two_factor_enabled:
        return jsonify({'message': 'Two-factor authentication is already enabled.'}), 400
        
    try:
        current_user.two_factor_secret = generate_totp_secret()
        db.session.commit()
        
        issuer = "TicketingSystem"
        label = f"{issuer}:{current_user.username}"
        provisioning_uri = f"otpauth://totp/{urllib.parse.quote(label)}?secret={current_user.two_factor_secret}&issuer={urllib.parse.quote(issuer)}"
        qr_url = f"https://api.qrserver.com/v1/create-qr-code/?size=200x200&data={urllib.parse.quote(provisioning_uri)}"
        
        return jsonify({
            'secret': current_user.two_factor_secret,
            'provisioning_uri': provisioning_uri,
            'qr_url': qr_url
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to setup 2FA: {str(e)}'}), 500


@auth_bp.route('/2fa/verify', methods=['POST'])
@token_required
def verify_2fa(current_user):
    if current_user.two_factor_enabled:
        return jsonify({'message': 'Two-factor authentication is already enabled.'}), 400
        
    data = request.get_json() or {}
    code = data.get('code', '').strip()
    
    if not code:
        return jsonify({'message': 'Verification code is required.'}), 400
        
    if verify_totp_token(current_user.two_factor_secret, code):
        try:
            current_user.two_factor_enabled = True
            db.session.commit()
            
            log_activity(current_user.id, 'Enable 2FA', "Two-factor authentication enabled successfully.")
            create_notification(
                user_id=current_user.id,
                title="2FA Enabled Successfully",
                message="Two-factor authentication has been enabled on your account.",
                notif_type="security_alert"
            )
            return jsonify({'message': 'Two-factor authentication enabled successfully.'}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({'message': f'Failed to enable 2FA: {str(e)}'}), 500
    else:
        return jsonify({'message': 'Invalid 2FA verification code.'}), 400


@auth_bp.route('/2fa/disable', methods=['POST'])
@token_required
def disable_2fa(current_user):
    if not current_user.two_factor_enabled:
        return jsonify({'message': 'Two-factor authentication is not enabled.'}), 400
        
    data = request.get_json() or {}
    code = data.get('code', '').strip()
    
    if not code:
        return jsonify({'message': 'Verification code is required.'}), 400
        
    if verify_totp_token(current_user.two_factor_secret, code):
        try:
            current_user.two_factor_enabled = False
            current_user.two_factor_secret = None
            db.session.commit()
            
            log_activity(current_user.id, 'Disable 2FA', "Two-factor authentication disabled.")
            create_notification(
                user_id=current_user.id,
                title="2FA Disabled",
                message="Two-factor authentication has been disabled on your account.",
                notif_type="security_alert"
            )
            return jsonify({'message': 'Two-factor authentication disabled.'}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({'message': f'Failed to disable 2FA: {str(e)}'}), 500
    else:
        return jsonify({'message': 'Invalid 2FA verification code.'}), 400


@auth_bp.route('/login-2fa', methods=['POST'])
def login_2fa():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    code = data.get('code', '').strip()
    
    if not username or not code:
        return jsonify({'message': 'Username and 2FA code are required.'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'message': 'User not found.'}), 404
        
    if not user.is_active:
        return jsonify({'message': 'Your account has been deactivated. Contact support.'}), 403
        
    if not user.two_factor_enabled:
        return jsonify({'message': '2FA is not enabled for this user.'}), 400
        
    if verify_totp_token(user.two_factor_secret, code):
        # Create user session
        session_token = secrets.token_hex(64)
        session = UserSession(
            user_id=user.id,
            session_token=session_token,
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent'),
            expires_at=datetime.now(timezone.utc) + timedelta(days=7)
        )
        db.session.add(session)
        db.session.commit()
        
        token = generate_token(user)
        log_activity(user.id, 'Login (2FA)', f"User {user.username} logged in successfully with 2FA.")
        
        return jsonify({
            'message': 'Login successful.',
            'token': token,
            'user': user.to_dict()
        }), 200
    else:
        return jsonify({'message': 'Invalid 2FA verification code.'}), 400
