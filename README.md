# Taskbook: Task Management System
Users register, log in and manage their own tasks. Nobody can see or change another user's tasks.

- **Frontend:** React, TypeScript, Vite, Tailwind, Apollo Client
- **Backend:** FastAPI, Strawberry GraphQL, SQLAlchemy, Alembic, JWT
- **Database:** PostgreSQL

Needs Python 3.11+, Node.js 20.19+ (or 22.12+) and PostgreSQL.

## 1. Create the database

Run this in psql

```sql
CREATE DATABASE taskdb;
```

## 2. Start the backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m uvicorn app.main:app --reload --port 8000
```

GraphQL page: http://localhost:8000/graphql

## 3. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Environment variables

| File | Name | Meaning |
| --- | --- | --- |
| backend/.env | `DATABASE_URL` | PostgreSQL address. In the password, write `@` as `%40` |
| backend/.env | `JWT_SECRET` | Signs the tokens. Generate: `python -c "import secrets; print(secrets.token_hex(32))"` |
| backend/.env | `JWT_EXPIRE_MINUTES` | Token lifetime, 60 by default |
| backend/.env | `FRONTEND_URL` | The only website allowed by CORS |
| frontend/.env | `VITE_API_URL` | GraphQL address |

The `.env` files are ignored by Git.

## Tests

```powershell
cd backend
python -m pytest -v
```

The tests cover login and task ownership. They use a temporary in-memory SQLite database, so PostgreSQL data is never touched. Browser checks are in `TEST_EVIDENCE.md`.

## Proofs

THe proofs of work is available in screenshots folder.