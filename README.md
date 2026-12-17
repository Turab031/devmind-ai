# DevMind AI

Landing page, login and registration (Milestone 1, part 1).

## Run with Docker
```bash
cp .env.example .env        # set JWT_SECRET (openssl rand -hex 32)
docker compose up --build
```
Open http://localhost:8080

## Run locally (without Docker)
```bash
# terminal 1 - needs a MongoDB on localhost:27017
cd backend && cp .env.example .env && npm install && npm run dev
# terminal 2
cd frontend && npm install && npm run dev      # http://localhost:5173
```

## Routes
| Path | Access |
|---|---|
| `/` | Landing page |
| `/login`, `/register` | Guests only (signed-in users go to `/app`) |
| `/app` | Signed-in users only (placeholder dashboard) |

API: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/health`.

## Not built yet
GitHub sign-in (Milestone 2), password reset, organizations and roles, refresh tokens / httpOnly cookies, automated tests.
