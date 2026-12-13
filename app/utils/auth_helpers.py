from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, jsonify, current_app
import jwt
from app.models import User

def generate_token(user):
    """
    Generates a JWT token for the user.
    """
    try:
        payload = {
            'sub': user.id,
            'username': user.username,
            'role': user.role,
            'exp': datetime.now(timezone.utc) + timedelta(hours=current_app.config.get('JWT_EXPIRY_HOURS', 24)),
            'iat': datetime.now(timezone.utc)
        }
        return jwt.encode(
            payload,
            current_app.config.get('JWT_SECRET', 'jwt-secret-key-67890!'),
            algorithm='HS256'
        )
    except Exception as e:
        return None

def decode_token(token):
    """
    Decodes the JWT token.
    """
    try:
        payload = jwt.decode(
            token,
            current_app.config.get('JWT_SECRET', 'jwt-secret-key-67890!'),
            algorithms=['HS256']
        )
        return payload
    except jwt.ExpiredSignatureError:
        return 'Signature expired. Please log in again.'
    except jwt.InvalidTokenError:
        return 'Invalid token. Please log in again.'

def token_required(f):
    """
    Decorator to ensure request has a valid JWT token.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Check Authorization header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Authentication token is missing!'}), 401
        
        data = decode_token(token)
        if isinstance(data, str):
            return jsonify({'message': data}), 401
            
        current_user = User.query.filter_by(id=data['sub'], is_active=True).first()
        if not current_user:
            return jsonify({'message': 'User not found or inactive!'}), 401
            
        return f(current_user, *args, **kwargs)
        
    return decorated

def admin_required(f):
    """
    Decorator to ensure current user is an admin.
    """
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        if current_user.role != 'admin':
            return jsonify({'message': 'Admin privileges required!'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

def agent_required(f):
    """
    Decorator to ensure current user is an agent.
    """
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        if current_user.role != 'agent':
            return jsonify({'message': 'Agent privileges required!'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

def staff_required(f):
    """
    Decorator to allow access to agents and admins.
    """
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        if current_user.role not in ['agent', 'admin']:
            return jsonify({'message': 'Staff privileges required!'}), 403
        return f(current_user, *args, **kwargs)
    return decorated
