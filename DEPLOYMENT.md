# Deployment Guide

WorkPulse is now a **full-stack app**: an Express API with a SQLite database,
serving the built React frontend. That changes the hosting requirements.

> **Vercel static hosting no longer works for this project.** Static hosts do not
> run a Node process and give you no persistent disk, so both the API and the
> database would disappear. `vercel.json` has been removed. Deploy to a host that
> runs Node and offers a persistent volume — Render, Railway, Fly.io, or any VPS.

## How it fits together

One Node process serves everything:

```
  Browser ──► Express (port 4000)
                ├── /api/*        → JSON API (auth, users, submissions)
                └── everything else → dist/ (the built React app)
```

Because the frontend and API share an origin, the session cookie is a plain
same-site `HttpOnly` cookie — no CORS configuration, and no token in
`localStorage` for a script to steal.

## Local development

```bash
npm install
npm run dev      # API on :4000 and Vite on :5173, together
```

Open http://localhost:5173. Vite proxies `/api` to the API server, so dev
behaves exactly like production.

Other scripts:

```bash
npm run dev:server   # API only
npm run dev:client   # frontend only
npm run test:api     # 59 end-to-end API checks against a throwaway database
npm run build        # build the frontend into dist/
npm start            # serve API + dist from one process
```

## Environment variables

Copy `.env.example` to `.env` and fill it in.

| Variable | Required | Purpose |
| --- | --- | --- |
| `JWT_SECRET` | **Yes in production** | Signs session tokens. The server refuses to start in production without it. In development a secret is generated into `server/data/.jwt-secret`. |
| `NODE_ENV` | Recommended | Set to `production` to enable the Secure cookie flag, strict CSP, and proxy-aware rate limiting. |
| `PORT` | No | Defaults to `4000`. Most hosts set this for you. |
| `DATA_DIR` | On most hosts | Where `workpulse.db` lives. Point this at a **persistent volume**, otherwise every restart wipes all data. |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Deploying to Render (example)

1. Push the repository to GitHub.
2. Create a new **Web Service** and connect the repo.
3. Settings:
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
4. Add a **Disk** (e.g. 1 GB) mounted at `/var/data`.
5. Environment variables:
   - `JWT_SECRET` — the generated value
   - `NODE_ENV` — `production`
   - `DATA_DIR` — `/var/data`
6. Deploy. The service serves both the API and the frontend on one URL.

Railway and Fly.io follow the same shape: build, start with `npm start`, attach a
volume, and point `DATA_DIR` at it.

## Behind a reverse proxy

In production the app sets `trust proxy = 1`, which assumes exactly one proxy in
front of it (the normal setup on Render/Railway/Fly, or a single nginx hop). If
you chain more proxies, adjust `app.set('trust proxy', …)` in
[server/index.js](server/index.js) — getting this wrong makes rate limiting see
every request as coming from one IP.

**Serve over HTTPS.** The session cookie is marked `Secure` in production, so it
will not be sent over plain HTTP and sign-in will appear to silently fail.

## Backups

All data lives in a single file: `$DATA_DIR/workpulse.db` (plus `-wal`/`-shm`
sidecar files). Back it up by copying those files, or run:

```bash
sqlite3 $DATA_DIR/workpulse.db ".backup '/backups/workpulse-$(date +%F).db'"
```

## First run

An empty database seeds a demo organisation (**Northwind Labs**) with
`admin` / `manager` / `employee` accounts. Before going live with real users,
either delete those accounts from the admin People tab, or start from a database
file where you have removed them.

## Pushing to GitHub

```bash
cd "F:\project\Employee Work Progress"
git remote add origin https://github.com/YOUR_USERNAME/employee-work-progress.git
git branch -M main
git push -u origin main
```

`.env` and `server/data/` are git-ignored — secrets and the database never get
committed.
