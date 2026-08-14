# WorkPulse — Employee Work Progress Tracking

A multi-organisation work-tracking application. Each company registers its own
isolated workspace, provisions its people through a strict chain, and gets
role-scoped visibility into daily progress.

React frontend · Express API · SQLite · bcrypt password hashing · JWT session in
an HttpOnly cookie.

## How it works

### Provisioning chain

| Role | Created by | Can create | Sees |
| --- | --- | --- | --- |
| **Admin** | Self-registers along with the organisation | Managers | Every submission in the organisation |
| **Manager** | An Admin | Employees (their own team) | Submissions from employees they created |
| **Employee** | A Manager | — | Their own submissions |

An employee's work is visible to **both** their manager and the organisation's
admin — and to nobody outside that organisation.

### Security model

Every rule above is enforced **on the server**, not in the browser:

- **Passwords** are hashed with bcrypt (cost 12) and never leave the database —
  no endpoint returns a hash.
- **Sessions** are JWTs delivered in an `HttpOnly`, `SameSite=Lax` cookie, so
  page scripts cannot read the token. `Secure` is set in production.
- **Token revocation** — each account carries a `token_version` that is bumped on
  every password change or reset, which immediately invalidates sessions issued
  before it.
- **Tenancy** — every query is filtered by the caller's organisation first, so a
  record cannot cross companies even with a guessed ID.
- **No trust in the client** — submission identity (name, employee ID, manager)
  comes from the session, not the request body, so it cannot be spoofed.
- **Input validation** with zod on every write endpoint; rate limiting on
  sign-in and registration.

Run `npm run test:api` to see all of this verified — 59 end-to-end checks
covering the provisioning chain, cross-tenant access attempts, spoofing, token
revocation and password rules.

## Features

- **Organisation registration** — company details plus the administrator account
  in one flow; you are signed straight in
- **Password management** — everyone can change their own password; admins reset
  any manager/employee in their organisation, managers reset their own reports
- **Employee workspace** — identity taken from the account, task checklist, work
  description, notes, and a full history
- **Manager workspace** — team progress feed, department filter, team directory
  with onboarding and password resets
- **Admin workspace** — organisation-wide progress with search and filters,
  people directory, company profile

## Getting started

```bash
npm install
npm run dev      # API on :4000 and Vite on :5173, together
```

Open http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | API + frontend together (development) |
| `npm run dev:server` | API only, with file watching |
| `npm run dev:client` | Vite dev server only |
| `npm run build` | Build the frontend into `dist/` |
| `npm start` | Serve API **and** built frontend from one process |
| `npm run test:api` | End-to-end API test suite |

See [DEPLOYMENT.md](DEPLOYMENT.md) for production configuration — this is a
full-stack app now, so it needs a Node host with a persistent disk (static
hosting like Vercel will not work).

## Demo workspace

An empty database seeds a demo organisation (**Northwind Labs**):

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Manager | `manager` | `manager123` |
| Employee | `employee` | `employee123` |

Use **Register your organisation** on the sign-in screen to create a fresh
company workspace. Remove the demo accounts before going live.

## Project structure

```
server/
  index.js                 app bootstrap, static serving, error handling
  db.js                    SQLite schema, row mappers, demo seed
  security.js              bcrypt, JWT, cookies, auth/role middleware
  schemas.js               zod request validation
  routes/
    auth.js                register, login, logout, me, change-password
    users.js               directory, provisioning, password resets
    submissions.js         role-scoped feed + filing
  test/api.test.js         end-to-end API checks
shared/
  constants.json           roles, departments, industries — shared by both sides
src/
  context/AuthContext.jsx  session state backed by /auth/me
  hooks/useAsyncData.js    loading / error / reload for API reads
  utils/api.js             API client
  utils/constants.js       re-exports shared constants
  components/
    ui/                    design system (AppShell, AuthLayout, FormField,
                           Modal, Tabs, StatCard, PersonCard, SubmissionCard,
                           EmptyState, Loading, Alert, Icons)
    Login.jsx  Register.jsx
    AdminDashboard.jsx  ManagerDashboard.jsx  EmployeeDashboard.jsx
    CreateUserDialog.jsx  ChangePasswordDialog.jsx  ResetPasswordDialog.jsx
    ProtectedRoute.jsx
```

## Tech stack

React 18 · React Router · Formik · Yup · TailwindCSS · Vite ·
Express 5 · SQLite (node-sqlite3-wasm) · bcryptjs · jsonwebtoken · zod · helmet
