# Hiwot Tulu Portfolio

A React/Vite portfolio with a FastAPI backend and MariaDB storage. Public project cards read from the database, contact messages are saved through the API, and administrator project management is protected by short-lived JWT bearer tokens.

## Features

- Dark navy and blue responsive portfolio dashboard: Home, About, Skills, Projects, Education & Experience, and Contact.
- Database-backed project listing and contact form.
- Administrator login, in-memory authentication state, protected project create/update/delete, and logout.
- Argon2 password hashing and expiring JWT access tokens.
- Explicit local CORS origins, configurable exact HTTPS production origins, and TLS verification for remote MySQL-compatible databases.
- Empty, loading, validation, and error states.

## Technology

- Frontend: React, Vite, JavaScript, CSS, React Icons, React Router.
- Backend: Python 3.14, FastAPI, SQLAlchemy, PyMySQL, PyJWT, Argon2.
- Database: XAMPP MariaDB for local development.

## Project layout

```text
my-portfolio/
  backend/
    app/                 FastAPI routes, models, schemas, and services
    sql/schema.sql       Initial schema for a new local database
    tests/               Isolated API/configuration tests
    .env.example         Safe variable-name and placeholder template
    requirements.txt     Runtime dependencies
    requirements-dev.txt Runtime and test dependencies
  public/                Static public assets
  src/
    components/          Portfolio and dashboard UI
    context/              In-memory administrator authentication
    pages/                Admin login/dashboard routes
    services/             API, projects, contacts, and auth clients
  .env                    Local Vite API URL; ignored by Git
```

## Local setup

### 1. Prepare MariaDB

Start XAMPP MariaDB locally on port `3302`. For a **new, empty local database only**, import `my-portfolio/backend/sql/schema.sql` using phpMyAdmin or the MariaDB client. The script creates `portfolio_db` and the `admin`, `projects`, and `contactmessages` tables if absent.

The schema file is an initial-install aid, not a migration tool: `CREATE TABLE IF NOT EXISTS` does not update an existing table. Back up existing databases before any schema change. This project does not currently include Alembic migrations.

### 2. Configure and run FastAPI

From `my-portfolio` in PowerShell:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` locally. Set the MariaDB host, port (`3302`), database user/password, and database name (`portfolio_db`). Set `JWT_SECRET_KEY` to a new high-entropy random value; never commit or reuse an exposed key. Keep credentials and JWT secrets in this backend-only file, not frontend variables.

`DB_SSL_CA` is optional for loopback XAMPP. For a remote database, configure it to the provider’s CA certificate path; the connection then verifies the certificate and database hostname. `CORS_ALLOWED_ORIGINS` is optional locally (defaults to the two Vite localhost origins). In production, set it to the exact HTTPS frontend origin or comma-separated exact HTTPS origins; wildcard origins are rejected.

Start the backend:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Create the first administrator interactively:

```powershell
.\venv\Scripts\python.exe -m app.create_admin
```

The command only creates an account if none exists, validates the username/email, requires a 12-character minimum password, and reads the password without echoing it. There is no public admin-registration endpoint.

### 3. Configure and run React/Vite

In another terminal, from `my-portfolio`, create or update `.env`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Vite exposes `VITE_` variables to browser JavaScript. Keep this value limited to the public API base URL—never put DB credentials, admin passwords, JWT secrets, or access tokens here.

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The token is held in React memory and is cleared by a page refresh; sign in again after refreshing.

## API reference

With FastAPI running, interactive OpenAPI documentation is available at `http://127.0.0.1:8000/docs`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Database connectivity health |
| GET | `/api/projects` | Public project list |
| GET | `/api/projects/{project_id}` | Public project detail |
| POST | `/api/contact` | Validate and save a contact message |
| POST | `/api/auth/login` | OAuth2 form login and access token |
| GET | `/api/auth/me` | Safe current-admin profile |
| POST | `/api/admin/projects` | Protected project creation |
| PUT | `/api/admin/projects/{project_id}` | Protected project update |
| DELETE | `/api/admin/projects/{project_id}` | Protected project deletion |
| GET | `/api/admin/contact-messages` | Protected, paginated contact message list and counts |
| PATCH | `/api/admin/contact-messages/{message_id}/status` | Protected read/unread status update |

Admin requests use `Authorization: Bearer <access-token>`. The API returns only the administrator’s ID, username, email, and timestamp—not the password hash.

## Checks and tests

Frontend, from `my-portfolio`:

```powershell
npm run lint
npm run build
```

Backend, from `my-portfolio/backend`:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\venv\Scripts\python.exe -m compileall app tests
.\venv\Scripts\python.exe -m pip check
.\venv\Scripts\python.exe -m pytest -q
```

The automated API tests use fake in-memory sessions and do not write to the configured portfolio database.

## Screenshots

No screenshots are committed yet. Add genuine captures of the running application when available; do not use placeholder screenshots or invented deployment URLs.

## Future improvements

- Add Alembic migrations and a reviewed backup/restore procedure before schema evolution.
- Configure edge/WAF rate limits for login and contact endpoints before public deployment.
- Configure hosting-level HTTPS, security headers, monitoring, and database backups.
- Replace any remaining sample profile/skills content with verified information.
- Consider storing portfolio images in an optimized media service if the collection grows.

## Deployment preparation

The local XAMPP database is for development; a public backend cannot safely connect to a developer’s machine. Use a managed production MySQL-compatible database, private network access where available, verified TLS, environment-based credentials, and automated backups. Do not expose XAMPP or its port to the public internet.

Deployment comparisons and current provider documentation are intentionally kept in the Step 8 audit report; nothing in this repository has been deployed or published.
