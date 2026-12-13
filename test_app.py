import unittest
import json
from app import create_app, db
from app.models import User, Ticket, Category, Priority, Department
from config import Config

class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    SECRET_KEY = 'test-secret-key-12345!'
    JWT_SECRET = 'test-jwt-secret-key-67890!'

class AppTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()
        
        # Seed basic lookup data
        self.seed_lookups()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def seed_lookups(self):
        # Priorities
        self.prio = Priority(name='High', color_code='danger')
        db.session.add(self.prio)
        # Categories
        self.cat = Category(name='Technical Support', description='Technical help')
        db.session.add(self.cat)
        # Departments
        self.dept = Department(name='Technical Team')
        db.session.add(self.dept)
        db.session.commit()

    def get_auth_headers(self, username, role='customer'):
        # Helper to create a user and get JWT auth header
        user = User(username=username, email=f"{username}@test.com", role=role, is_verified=True)
        user.set_password('password123')
        db.session.add(user)
        db.session.commit()
        
        # Login
        response = self.client.post('/api/login', data=json.dumps({
            'username': username,
            'password': 'password123'
        }), content_type='application/json')
        
        data = json.loads(response.data)
        return {'Authorization': f"Bearer {data['token']}"}, user

    # 1. Test User Registration API
    def test_user_registration(self):
        response = self.client.post('/api/register', data=json.dumps({
            'username': 'newcustomer',
            'email': 'newcustomer@test.com',
            'password': 'PasswordVal123!'
        }), content_type='application/json')
        
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.data)
        self.assertIn('Registration successful', data['message'])
        self.assertEqual(data['user']['username'], 'newcustomer')

    # 2. Test User Login API
    def test_user_login(self):
        # Create user
        user = User(username='testlogin', email='testlogin@test.com', is_verified=True)
        user.set_password('mySecurePass123!')
        db.session.add(user)
        db.session.commit()
        
        # Test success login
        response = self.client.post('/api/login', data=json.dumps({
            'username': 'testlogin',
            'password': 'mySecurePass123!'
        }), content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn('token', data)
        
        # Test invalid password login
        response_fail = self.client.post('/api/login', data=json.dumps({
            'username': 'testlogin',
            'password': 'wrongpassword'
        }), content_type='application/json')
        self.assertEqual(response_fail.status_code, 401)

    # 3. Test Ticket Lifecycle
    def test_ticket_lifecycle(self):
        headers, customer = self.get_auth_headers('tkt_customer', 'customer')
        
        # Create ticket
        response = self.client.post('/api/tickets', data=json.dumps({
            'subject': 'Internet is Down',
            'description': 'My office router displays red blinking light.',
            'category_id': self.cat.id,
            'priority_id': self.prio.id,
            'department_id': self.dept.id
        }), headers=headers, content_type='application/json')
        
        self.assertEqual(response.status_code, 201)
        tkt_data = json.loads(response.data)
        ticket_id = tkt_data['ticket']['id']
        self.assertEqual(tkt_data['ticket']['status'], 'Open')
        
        # Get auth headers for Admin
        admin_headers, admin = self.get_auth_headers('tkt_admin', 'admin')
        
        # Admin Updates status to In Progress
        response_update = self.client.put(f'/api/tickets/{ticket_id}', data=json.dumps({
            'status': 'In Progress'
        }), headers=admin_headers, content_type='application/json')
        self.assertEqual(response_update.status_code, 200)
        
        # Check details
        response_detail = self.client.get(f'/api/tickets/{ticket_id}', headers=headers)
        self.assertEqual(response_detail.status_code, 200)
        detail_data = json.loads(response_detail.data)
        self.assertEqual(detail_data['status'], 'In Progress')
        self.assertEqual(len(detail_data['history']), 2) # created + status change

    # 4. Test Comments API
    def test_comments(self):
        headers, customer = self.get_auth_headers('comment_user', 'customer')
        
        # Create ticket
        response = self.client.post('/api/tickets', data=json.dumps({
            'subject': 'Billing question',
            'description': 'Need tax invoice copy.',
            'category_id': self.cat.id,
            'priority_id': self.prio.id
        }), headers=headers, content_type='application/json')
        ticket_id = json.loads(response.data)['ticket']['id']
        
        # Add comment
        response_comment = self.client.post(f'/api/tickets/{ticket_id}/comments', data=json.dumps({
            'comment_text': 'I need it by Friday please.'
        }), headers=headers, content_type='application/json')
        self.assertEqual(response_comment.status_code, 201)
        
        # Get details and check comment
        response_detail = self.client.get(f'/api/tickets/{ticket_id}', headers=headers)
        data = json.loads(response_detail.data)
        self.assertEqual(len(data['comments']), 1)
        self.assertEqual(data['comments'][0]['comment_text'], 'I need it by Friday please.')

    # 5. Test Two-Factor Authentication API
    def test_two_factor_auth(self):
        from app.routes.auth import get_totp_token, generate_totp_secret
        
        headers, user = self.get_auth_headers('two_factor_user', 'customer')
        
        # 1. Setup 2FA
        response = self.client.post('/api/2fa/setup', headers=headers, content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn('secret', data)
        self.assertIn('qr_url', data)
        secret = data['secret']
        
        # 2. Verify 2FA with incorrect code
        response_invalid = self.client.post('/api/2fa/verify', data=json.dumps({
            'code': '000000'
        }), headers=headers, content_type='application/json')
        self.assertEqual(response_invalid.status_code, 400)
        
        # Generate valid code
        valid_code = get_totp_token(secret)
        
        # 3. Verify 2FA with correct code
        response_valid = self.client.post('/api/2fa/verify', data=json.dumps({
            'code': valid_code
        }), headers=headers, content_type='application/json')
        self.assertEqual(response_valid.status_code, 200)
        
        # User model two_factor_enabled should be True
        db.session.refresh(user)
        self.assertTrue(user.two_factor_enabled)
        
        # 4. Login attempts with 2FA enabled
        # Normal login should return two_factor_required
        response_login_attempt = self.client.post('/api/login', data=json.dumps({
            'username': 'two_factor_user',
            'password': 'password123'
        }), content_type='application/json')
        self.assertEqual(response_login_attempt.status_code, 200)
        login_data = json.loads(response_login_attempt.data)
        self.assertTrue(login_data.get('two_factor_required'))
        self.assertEqual(login_data.get('username'), 'two_factor_user')
        
        # Verify 2FA code during login
        login_code = get_totp_token(secret)
        response_login_2fa = self.client.post('/api/login-2fa', data=json.dumps({
            'username': 'two_factor_user',
            'code': login_code
        }), content_type='application/json')
        self.assertEqual(response_login_2fa.status_code, 200)
        login_2fa_data = json.loads(response_login_2fa.data)
        self.assertIn('token', login_2fa_data)
        
        # 5. Disable 2FA
        disable_code = get_totp_token(secret)
        response_disable = self.client.post('/api/2fa/disable', data=json.dumps({
            'code': disable_code
        }), headers=headers, content_type='application/json')
        self.assertEqual(response_disable.status_code, 200)
        
        # User model two_factor_enabled should be False
        db.session.refresh(user)
        self.assertFalse(user.two_factor_enabled)

if __name__ == '__main__':
    unittest.main()
