from datetime import datetime, timezone
from app import create_app, db
from app.models import User, Department, Category, Priority, AgentDetail, Notification

app = create_app()

def reset_default_accounts():
    with app.app_context():
        print("Resetting database to default accounts...")
        
        # 1. Clean existing tickets, notifications, agents, and users (except admin)
        db.session.query(Notification).delete()
        from app.models import Ticket, TicketComment, TicketHistory, Attachment, CustomerFeedback
        db.session.query(CustomerFeedback).delete()
        db.session.query(TicketComment).delete()
        db.session.query(TicketHistory).delete()
        db.session.query(Attachment).delete()
        db.session.query(Ticket).delete()
        db.session.query(AgentDetail).delete()
        User.query.filter(User.username != 'admin').delete()
        db.session.commit()
        
        # 2. Get lookups
        priorities = {p.name: p for p in Priority.query.all()}
        categories = {c.name: c for c in Category.query.all()}
        departments = {d.name: d for d in Department.query.all()}
        
        if not priorities:
            print("Priorities not found. Run run.py first.")
            return
            
        # 3. Create default agent account
        def_agent = User(username="agent", email="agent@supportsystem.local", role="agent", is_verified=True)
        def_agent.set_password("agent")
        db.session.add(def_agent)
        db.session.commit()
        
        def_agent_detail = AgentDetail(
            user_id=def_agent.id,
            department_id=departments["Technical Team"].id,
            status='active',
            rating=5.0
        )
        db.session.add(def_agent_detail)
        db.session.commit()
            
        # 4. Create default customer account
        customer = User(username="customer", email="customer@supportsystem.local", role="customer", is_verified=True)
        customer.set_password("customer")
        db.session.add(customer)
        db.session.commit()
        
        # 5. Commit and print
        db.session.commit()
        print("Database reset complete (admin, agent, customer seeded; 0 tickets).")

if __name__ == '__main__':
    reset_default_accounts()
