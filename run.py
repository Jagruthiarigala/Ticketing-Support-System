import os
from app import create_app, db
from app.models import User, Department, Category, Priority, Setting, AgentDetail

app = create_app()

def seed_database():
    with app.app_context():
        # 1. Create tables
        db.create_all()
        
        # Migrations for 2FA columns
        try:
            db.session.execute(db.text("ALTER TABLE users ADD COLUMN two_factor_enabled BOOLEAN DEFAULT 0 NOT NULL"))
            db.session.commit()
            print("[Migration] Added two_factor_enabled to users table.")
        except Exception as e:
            db.session.rollback()
            
        try:
            db.session.execute(db.text("ALTER TABLE users ADD COLUMN two_factor_secret VARCHAR(32)"))
            db.session.commit()
            print("[Migration] Added two_factor_secret to users table.")
        except Exception as e:
            db.session.rollback()
        
        # 2. Seed Priorities if empty
        if Priority.query.count() == 0:
            priorities = [
                Priority(name='Low', color_code='info'),
                Priority(name='Medium', color_code='warning'),
                Priority(name='High', color_code='danger'),
                Priority(name='Critical', color_code='dark')
            ]
            db.session.bulk_save_objects(priorities)
            db.session.commit()
            print("[Seed] Priorities seeded successfully.")
            
        # 3. Seed Categories if empty
        if Category.query.count() == 0:
            categories = [
                Category(name='Technical Support', description='Hardware, software, and networking issues.'),
                Category(name='Billing Issues', description='Invoices, charges, and payment questions.'),
                Category(name='Account Issues', description='Login issues, registration, and permission errors.'),
                Category(name='Service Requests', description='Requesting new services or software licenses.'),
                Category(name='Product Support', description='Inquiries regarding product features.'),
                Category(name='General Inquiry', description='General information or questions.'),
                Category(name='Other', description='Any issue not fitting the other categories.')
            ]
            db.session.bulk_save_objects(categories)
            db.session.commit()
            print("[Seed] Categories seeded successfully.")
            
        # 4. Seed Departments if empty
        if Department.query.count() == 0:
            departments = [
                Department(name='Technical Team', description='Handles advanced tech bugs and setups.'),
                Department(name='Billing Team', description='Handles refund requests and subscriptions.'),
                Department(name='Customer Support', description='First line general inquiries.'),
                Department(name='Product Support', description='Product features and specifications.'),
                Department(name='Administration', description='Overall settings and operations.')
            ]
            db.session.bulk_save_objects(departments)
            db.session.commit()
            print("[Seed] Departments seeded successfully.")
            
        # 5. Seed SMTP Settings if empty
        if Setting.query.count() == 0:
            smtp_settings = [
                Setting(key='smtp_host', value='smtp.gmail.com'),
                Setting(key='smtp_port', value='587'),
                Setting(key='smtp_username', value=''),
                Setting(key='smtp_password', value=''),
                Setting(key='sender_email', value='noreply@supportsystem.local')
            ]
            db.session.bulk_save_objects(smtp_settings)
            db.session.commit()
            print("[Seed] SMTP Default Settings seeded successfully.")
            
        # 6. Seed Default Users if empty
        if User.query.count() == 0:
            # Create Admin
            admin = User(username='admin', email='admin@supportsystem.local', role='admin', is_verified=True)
            admin.set_password('admin')
            db.session.add(admin)
            
            # Create Agent
            agent = User(username='agent', email='agent@supportsystem.local', role='agent', is_verified=True)
            agent.set_password('agent')
            db.session.add(agent)
            
            # Create Customer
            customer = User(username='customer', email='customer@supportsystem.local', role='customer', is_verified=True)
            customer.set_password('customer')
            db.session.add(customer)
            
            db.session.commit()
            
            # Assign Agent Detail to agent user
            # Associate agent with first department (Technical Team)
            tech_dept = Department.query.filter_by(name='Technical Team').first()
            agent_detail = AgentDetail(
                user_id=agent.id,
                department_id=tech_dept.id if tech_dept else None,
                status='active',
                rating=5.0
            )
            db.session.add(agent_detail)
            db.session.commit()
            
            print("[Seed] Users seeded successfully:")
            print("  - Admin: admin / admin")
            print("  - Agent: agent / agent")
            print("  - Customer: customer / customer")

if __name__ == '__main__':
    seed_database()
    debug_mode = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    app.run(host='0.0.0.0', port=5000, debug=debug_mode)
