# GoPractice

Example full-stack projects with a **Go** backend and a **React + TypeScript** frontend. Neither needs a database.

| Folder      | What it is                                                         |
|-------------|--------------------------------------------------------------------|
| `go-crud/`  | Create / read / update / delete items (API on port 8080)           |
| `go-login/` | Register, log in and log out with hashed passwords (port 8081)     |
| *(root)*    | Landing page (React + TS) to browse the code and download each project |

## Landing page

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

Before `dev` and `build`, `scripts/collect.mjs` runs automatically. It reads `go-crud/` and `go-login/` and generates:

- `public/downloads/<project>.zip` for the download buttons
- `src/generated/projects.json` for the code explorer

Both are generated (and git-ignored), so the page always shows the current code.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds and deploys the landing page on every push to `main`.

1. Push this folder to a GitHub repository.
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main`, or run the workflow manually from the **Actions** tab.

The site is published at `https://<your-username>.github.io/<repo-name>/`.

## Run an example project

```bash
# Terminal 1: backend
cd go-crud/backend
go run .

# Terminal 2: frontend
cd go-crud/frontend
npm install
npm run dev
```

Use `go-login` in place of `go-crud` for the login example.

---

Built by [Charles Pura](https://charlespuraportfolio.vercel.app) · [GitHub](https://github.com/charlespura)
