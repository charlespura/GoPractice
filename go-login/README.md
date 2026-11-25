# Go Login / Register (no database)

- `backend/` — Go API using only the standard library. Users and sessions are kept in memory, so they reset when the server restarts. Passwords are hashed with PBKDF2-SHA256 and a random salt.
- `frontend/` — React + TypeScript (Vite) with Login and Register forms and a page for the logged-in user.

## Run

Requires Go 1.24+ and Node.js. Use two terminals:

```bash
# Terminal 1
cd /c/xampp/htdocs/GoPractice/go-login/backend
go run .
# -> http://localhost:8081

# Terminal 2
cd /c/xampp/htdocs/GoPractice/go-login/frontend
npm install   # first time only
npm run dev
# -> open the URL it prints (usually http://localhost:5173)
```

## API

| Method | Path          | Body                              | Auth            |
|--------|---------------|-----------------------------------|-----------------|
| POST   | /api/register | `{ "name", "email", "password" }` |                 |
| POST   | /api/login    | `{ "email", "password" }`         |                 |
| GET    | /api/me       |                                   | `Bearer <token>`|
| POST   | /api/logout   |                                   | `Bearer <token>`|
