# Go CRUD (no database)

- `backend/` — Go REST API using only the standard library. Data is kept in memory (a map guarded by a mutex), so it resets when the server restarts.
- `frontend/` — React + TypeScript (Vite) UI.

## Run

Requires Go 1.22+ and Node.js.

```bash
# terminal 1
cd backend
go run .
# -> http://localhost:8080

# terminal 2
cd frontend
npm install
npm run dev
# -> http://localhost:5173
```

## API

| Method | Path              | Body                          |
|--------|-------------------|-------------------------------|
| GET    | /api/items        |                               |
| GET    | /api/items/{id}   |                               |
| POST   | /api/items        | `{ "name", "description" }`   |
| PUT    | /api/items/{id}   | `{ "name", "description" }`   |
| DELETE | /api/items/{id}   |                               |
