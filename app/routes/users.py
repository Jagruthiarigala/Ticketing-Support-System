from datetime import datetime, timezone
import smtplib
from email.mime.text import MIMEText
from flask import Blueprint, request, jsonify
from app import db
from app.models import User, AgentDetail, Department, Category, Priority, Setting
from app.utils.auth_helpers import token_required, admin_required, staff_required
from app.utils.audit import log_activity

users_bp = Blueprint('users', __name__)

# --- User Management (Admins/Agents Get access) ---

@users_bp.route('/users', methods=['GET'])
@staff_required
def get_users(current_user):
    role_filter = request.args.get('role')
    query = User.query
    if role_filter:
        query = query.filter_by(role=role_filter)
        
    users = query.all()
    return jsonify([u.to_dict() for u in users]), 200


@users_bp.route('/users', methods=['POST'])
@admin_required
def create_user(current_user):
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    role = data.get('role', 'customer') # customer, agent, admin
    is_active = data.get('is_active', True)
    
    if not username or not email or not password:
        return jsonify({'message': 'Username, email, and password are required.'}), 400
        
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already exists.'}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already exists.'}), 400
        
    try:
        user = User(
            username=username,
            email=email,
            role=role,
            is_active=is_active,
            is_verified=True # Admin created users are pre-verified
        )
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        
        # If it's an agent, add Agent Detail record
        if role == 'agent':
            department_id = data.get('department_id')
            agent = AgentDetail(
                user_id=user.id,
                department_id=department_id if department_id else None,
                status='active',
                rating=5.0
            )
            db.session.add(agent)
            db.session.commit()
            
        log_activity(current_user.id, 'Create User', f"Admin created user: {username} (Role: {role}).")
        return jsonify({'message': 'User created successfully.', 'user': user.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create user: {str(e)}'}), 500


@users_bp.route('/users/<int:id>', methods=['PUT'])
@token_required
def update_user(current_user, id):
    user = User.query.get_or_404(id)
    
    # Permission check: must be admin OR the user modifying their own profile
    if current_user.role != 'admin' and current_user.id != user.id:
        return jsonify({'message': 'Access denied.'}), 403
        
    data = request.get_json() or {}
    
    # Prevent non-admins from changing their role, username, or active status
    if current_user.role != 'admin':
        if 'role' in data or 'username' in data or 'is_active' in data:
            return jsonify({'message': 'Only administrators can change role, username, or active status.'}), 403
            
    try:
        if 'email' in data:
            email = data['email'].strip()
            existing = User.query.filter_by(email=email).first()
            if existing and existing.id != user.id:
                return jsonify({'message': 'Email already in use.'}), 400
            user.email = email
            
        if 'username' in data and current_user.role == 'admin':
            username = data['username'].strip()
            existing = User.query.filter_by(username=username).first()
            if existing and existing.id != user.id:
                return jsonify({'message': 'Username already in use.'}), 400
            user.username = username
            
        if 'password' in data and data['password'] != '':
            user.set_password(data['password'])
            
        if 'role' in data and current_user.role == 'admin':
            old_role = user.role
            new_role = data['role']
            
            if old_role != new_role:
                user.role = new_role
                # If changing to agent, create agent details
                if new_role == 'agent' and not user.agent_detail:
                    agent = AgentDetail(user_id=user.id, status='active', rating=5.0)
                    db.session.add(agent)
                # If changing from agent, remove agent details
                elif old_role == 'agent' and user.agent_detail:
                    db.session.delete(user.agent_detail)
                    
        if 'is_active' in data and current_user.role == 'admin':
            user.is_active = data['is_active']
            
        # Agent specific details update (department, status)
        if user.role == 'agent' and user.agent_detail:
            if 'department_id' in data:
                dept_id = data['department_id']
                if dept_id:
                    # check dept exists
                    dept = Department.query.get(dept_id)
                    if not dept:
                        return jsonify({'message': 'Invalid department.'}), 400
                    user.agent_detail.department_id = dept_id
                else:
                    user.agent_detail.department_id = None
            if 'status' in data:
                user.agent_detail.status = data['status']
                
        db.session.commit()
        log_activity(current_user.id, 'Update User', f"Updated user profile for: {user.username}.")
        return jsonify({'message': 'User updated successfully.', 'user': user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to update user: {str(e)}'}), 500


@users_bp.route('/users/<int:id>', methods=['DELETE'])
@admin_required
def delete_user(current_user, id):
    user = User.query.get_or_404(id)
    if user.id == current_user.id:
        return jsonify({'message': 'You cannot delete your own account.'}), 400
        
    try:
        username = user.username
        db.session.delete(user)
        db.session.commit()
        log_activity(current_user.id, 'Delete User', f"Deleted user: {username}.")
        return jsonify({'message': f'User {username} deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete user: {str(e)}'}), 500


# --- Department CRUD ---

@users_bp.route('/departments', methods=['GET'])
@token_required
def get_departments(current_user):
    depts = Department.query.all()
    return jsonify([d.to_dict() for d in depts]), 200


@users_bp.route('/departments', methods=['POST'])
@admin_required
def create_department(current_user):
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    
    if not name:
        return jsonify({'message': 'Department name is required.'}), 400
        
    if Department.query.filter_by(name=name).first():
        return jsonify({'message': 'Department name already exists.'}), 400
        
    try:
        dept = Department(name=name, description=description)
        db.session.add(dept)
        db.session.commit()
        log_activity(current_user.id, 'Create Department', f"Created department: {name}.")
        return jsonify({'message': 'Department created successfully.', 'department': dept.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create department: {str(e)}'}), 500


@users_bp.route('/departments/<int:id>', methods=['PUT'])
@admin_required
def update_department(current_user, id):
    dept = Department.query.get_or_404(id)
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    
    if not name:
        return jsonify({'message': 'Department name is required.'}), 400
        
    existing = Department.query.filter_by(name=name).first()
    if existing and existing.id != dept.id:
        return jsonify({'message': 'Department name already in use.'}), 400
        
    try:
        old_name = dept.name
        dept.name = name
        dept.description = description
        db.session.commit()
        log_activity(current_user.id, 'Update Department', f"Updated department: {old_name} -> {name}.")
        return jsonify({'message': 'Department updated successfully.', 'department': dept.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to update department: {str(e)}'}), 500


@users_bp.route('/departments/<int:id>', methods=['DELETE'])
@admin_required
def delete_department(current_user, id):
    dept = Department.query.get_or_404(id)
    try:
        name = dept.name
        db.session.delete(dept)
        db.session.commit()
        log_activity(current_user.id, 'Delete Department', f"Deleted department: {name}.")
        return jsonify({'message': f'Department {name} deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete department: {str(e)}'}), 500


# --- Category CRUD ---

@users_bp.route('/categories', methods=['GET'])
@token_required
def get_categories(current_user):
    cats = Category.query.all()
    return jsonify([c.to_dict() for c in cats]), 200


@users_bp.route('/categories', methods=['POST'])
@admin_required
def create_category(current_user):
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    
    if not name:
        return jsonify({'message': 'Category name is required.'}), 400
        
    if Category.query.filter_by(name=name).first():
        return jsonify({'message': 'Category name already exists.'}), 400
        
    try:
        cat = Category(name=name, description=description)
        db.session.add(cat)
        db.session.commit()
        log_activity(current_user.id, 'Create Category', f"Created category: {name}.")
        return jsonify({'message': 'Category created successfully.', 'category': cat.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create category: {str(e)}'}), 500


@users_bp.route('/categories/<int:id>', methods=['PUT'])
@admin_required
def update_category(current_user, id):
    cat = Category.query.get_or_404(id)
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    
    if not name:
        return jsonify({'message': 'Category name is required.'}), 400
        
    existing = Category.query.filter_by(name=name).first()
    if existing and existing.id != cat.id:
        return jsonify({'message': 'Category name already in use.'}), 400
        
    try:
        old_name = cat.name
        cat.name = name
        cat.description = description
        db.session.commit()
        log_activity(current_user.id, 'Update Category', f"Updated category: {old_name} -> {name}.")
        return jsonify({'message': 'Category updated successfully.', 'category': cat.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to update category: {str(e)}'}), 500


@users_bp.route('/categories/<int:id>', methods=['DELETE'])
@admin_required
def delete_category(current_user, id):
    cat = Category.query.get_or_404(id)
    try:
        name = cat.name
        db.session.delete(cat)
        db.session.commit()
        log_activity(current_user.id, 'Delete Category', f"Deleted category: {name}.")
        return jsonify({'message': f'Category {name} deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete category: {str(e)}'}), 500


# --- Priority CRUD ---

@users_bp.route('/priorities', methods=['GET'])
@token_required
def get_priorities(current_user):
    prios = Priority.query.all()
    return jsonify([p.to_dict() for p in prios]), 200


@users_bp.route('/priorities', methods=['POST'])
@admin_required
def create_priority(current_user):
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    color_code = data.get('color_code', '').strip()
    
    if not name or not color_code:
        return jsonify({'message': 'Priority name and color code are required.'}), 400
        
    if Priority.query.filter_by(name=name).first():
        return jsonify({'message': 'Priority name already exists.'}), 400
        
    try:
        prio = Priority(name=name, color_code=color_code)
        db.session.add(prio)
        db.session.commit()
        log_activity(current_user.id, 'Create Priority', f"Created priority level: {name}.")
        return jsonify({'message': 'Priority created successfully.', 'priority': prio.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create priority: {str(e)}'}), 500


@users_bp.route('/priorities/<int:id>', methods=['PUT'])
@admin_required
def update_priority(current_user, id):
    prio = Priority.query.get_or_404(id)
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    color_code = data.get('color_code', '').strip()
    
    if not name or not color_code:
        return jsonify({'message': 'Priority name and color code are required.'}), 400
        
    existing = Priority.query.filter_by(name=name).first()
    if existing and existing.id != prio.id:
        return jsonify({'message': 'Priority name already in use.'}), 400
        
    try:
        old_name = prio.name
        prio.name = name
        prio.color_code = color_code
        db.session.commit()
        log_activity(current_user.id, 'Update Priority', f"Updated priority: {old_name} -> {name}.")
        return jsonify({'message': 'Priority updated successfully.', 'priority': prio.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to update priority: {str(e)}'}), 500


@users_bp.route('/priorities/<int:id>', methods=['DELETE'])
@admin_required
def delete_priority(current_user, id):
    prio = Priority.query.get_or_404(id)
    try:
        name = prio.name
        db.session.delete(prio)
        db.session.commit()
        log_activity(current_user.id, 'Delete Priority', f"Deleted priority: {name}.")
        return jsonify({'message': f'Priority {name} deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete priority: {str(e)}'}), 500


# --- SMTP Settings (Admins Only) ---

@users_bp.route('/settings', methods=['GET'])
@admin_required
def get_settings(current_user):
    settings = Setting.query.all()
    # Mask password
    result = []
    for s in settings:
        val = s.value
        if s.key == 'smtp_password' and val:
            val = '********'
        result.append({'key': s.key, 'value': val})
    return jsonify(result), 200


@users_bp.route('/settings', methods=['POST'])
@admin_required
def save_settings(current_user):
    data = request.get_json() or {}
    
    try:
        for key, value in data.items():
            setting = Setting.query.filter_by(key=key).first()
            
            # If password is masked, do not overwrite if it wasn't edited
            if key == 'smtp_password' and value == '********':
                continue
                
            if setting:
                setting.value = str(value)
            else:
                setting = Setting(key=key, value=str(value))
                db.session.add(setting)
                
        db.session.commit()
        log_activity(current_user.id, 'Save Settings', "Updated application configuration settings.")
        return jsonify({'message': 'Settings saved successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to save settings: {str(e)}'}), 500


@users_bp.route('/settings/test-email', methods=['POST'])
@admin_required
def test_email(current_user):
    data = request.get_json() or {}
    test_recipient = data.get('test_email', '').strip()
    
    if not test_recipient:
        return jsonify({'message': 'Test email address is required.'}), 400
        
    smtp_keys = ['smtp_host', 'smtp_port', 'smtp_username', 'smtp_password', 'sender_email']
    settings = Setting.query.filter(Setting.key.in_(smtp_keys)).all()
    smtp_settings = {s.key: s.value for s in settings}
    
    host = smtp_settings.get('smtp_host')
    port = smtp_settings.get('smtp_port')
    user = smtp_settings.get('smtp_username')
    password = smtp_settings.get('smtp_password')
    sender = smtp_settings.get('sender_email', 'noreply@supportsystem.local')
    
    if not host or not port or not user or not password:
        return jsonify({'message': 'SMTP configurations are incomplete.'}), 400
        
    try:
        msg = MIMEText('This is a test email from the Ticketing & Support System.')
        msg['Subject'] = 'SMTP Configuration Test'
        msg['From'] = sender
        msg['To'] = test_recipient
        
        server = smtplib.SMTP(host, int(port), timeout=10)
        server.starttls()
        server.login(user, password)
        server.sendmail(sender, test_recipient, msg.as_string())
        server.quit()
        
        log_activity(current_user.id, 'Test SMTP Email', f"Sent test email successfully to {test_recipient}.")
        return jsonify({'message': 'Test email sent successfully!'}), 200
    except Exception as e:
        return jsonify({'message': f'SMTP Connection Failed: {str(e)}'}), 500


@users_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    return jsonify(current_user.to_dict()), 200


@users_bp.route('/notifications', methods=['GET'])
@token_required
def get_notifications(current_user):
    notifs = User.query.get(current_user.id).notifications
    # Limit to last 50
    notifs_sorted = sorted(notifs, key=lambda x: x.created_at, reverse=True)[:50]
    return jsonify([n.to_dict() for n in notifs_sorted]), 200


@users_bp.route('/notifications/read', methods=['POST'])
@token_required
def mark_notifications_read(current_user):
    notifs = User.query.get(current_user.id).notifications
    for n in notifs:
        n.is_read = True
    db.session.commit()
    return jsonify({'message': 'All notifications marked as read.'}), 200


@users_bp.route('/activity-logs', methods=['GET'])
@admin_required
def get_activity_logs(current_user):
    logs = User.query.get(current_user.id).logs if current_user.role != 'admin' else db.session.query(ActivityLog).all()
    # Limit to last 100
    logs_sorted = sorted(logs, key=lambda x: x.created_at, reverse=True)[:100]
    return jsonify([l.to_dict() for l in logs_sorted]), 200
