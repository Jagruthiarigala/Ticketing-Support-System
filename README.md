# Ticketing & Support Management System

A web-based support ticketing and issue tracking application built with Flask, SQLAlchemy, and a single-page frontend using Bootstrap 5, Chart.js, and DataTables.

## Features

- **Role-Based Access Control**:
  - **Customer**: Create and track tickets, upload file attachments, post comments, view ticket history, and submit feedback ratings after resolution.
  - **Support Agent**: Pick up tickets, update status/priority/category, add public replies or internal staff notes, and monitor assigned workload.
  - **Administrator**: Manage users, agents, departments, categories, and priorities; view analytics charts; and export reports in CSV, Excel, or PDF formats.
- **Authentication & Security**: JWT-based API authentication, bcrypt password hashing, email verification and password reset tokens, optional TOTP two-factor authentication (2FA), and activity audit logs.
- **Dashboards & Themes**: Ticket trend and priority charts powered by Chart.js with light and dark theme support.

## Project Structure

```text
.
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── run.py                 # App entry point and initial database seeder
├── config.py              # Environment and Flask configuration
├── seed_mockup_data.py    # Utility script to reset default accounts
├── test_app.py            # API integration test suite
└── app/
    ├── __init__.py        # Flask app factory and blueprint registration
    ├── models.py          # SQLAlchemy ORM models
    ├── routes/
    │   ├── auth.py        # Login, registration, password reset, and 2FA endpoints
    │   ├── tickets.py     # Ticket CRUD, comments, and file attachments
    │   ├── users.py       # Users, departments, categories, priorities, and settings
    │   ├── dashboard.py   # Role-based dashboard metrics
    │   ├── reports.py     # CSV, Excel, and PDF report exports
    │   └── feedback.py    # Customer feedback ratings
    ├── utils/
    │   ├── auth_helpers.py  # JWT encoding/decoding and role decorators
    │   ├── notifications.py # In-app notifications and background email helper
    │   └── audit.py         # Activity logging helper
    ├── static/
    │   ├── css/style.css
    │   ├── js/
    │   │   ├── api.js
    │   │   ├── app.js
    │   │   ├── charts.js
    │   │   └── ui.js
    │   └── uploads/
    └── templates/
        └── index.html
```

## Setup & Running Locally

### Prerequisites

- Python 3.8+

### Installation

1. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows
   venv\Scripts\activate
   # macOS / Linux
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. (Optional) Copy `.env.example` to `.env` and configure mail/database settings:
   ```bash
   cp .env.example .env
   ```

4. Start the application:
   ```bash
   python run.py
   ```

5. Open `http://localhost:5000` in your browser.

### Running with Docker

```bash
docker-compose up --build
```

## Default Accounts

On first run, `run.py` creates the SQLite database (`ticketing_system.db`) and seeds default lookups and accounts:

| Role | Username | Password | Email |
| :--- | :--- | :--- | :--- |
| Admin | `admin` | `admin` | `admin@supportsystem.local` |
| Agent | `agent` | `agent` | `agent@supportsystem.local` |
| Customer | `customer` | `customer` | `customer@supportsystem.local` |

Change these credentials before deploying to any public environment.

## Running Tests

```bash
python test_app.py
```

Tests run against an in-memory SQLite database (`sqlite:///:memory:`).
