require('dotenv').config();

const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const { db, publicOrganization, seedDemoData, DB_PATH } = require('./db');
const { ApiError, requireAuth } = require('./security');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const submissionRoutes = require('./routes/submissions');

const PORT = Number(process.env.PORT || 4000);
const IS_PROD = process.env.NODE_ENV === 'production';

seedDemoData();

const app = express();

// Behind a single reverse proxy in production (needed for correct rate-limit IPs).
if (IS_PROD) app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: IS_PROD ? undefined : false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(express.json({ limit: '64kb' }));
app.use(cookieParser());

// Broad safety net; the auth routes add a much stricter limiter of their own.
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many requests — please slow down' }
  })
);

/* -------------------------------- Routes ---------------------------------- */

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/submissions', submissionRoutes);

app.get('/api/organization', requireAuth, (req, res) => {
  const org = db.get('SELECT * FROM organizations WHERE id = ?', [req.user.orgId]);
  if (!org) throw new ApiError(404, 'Organisation not found');
  res.json({ organization: publicOrganization(org) });
});

app.use('/api', (_req, _res, next) => next(new ApiError(404, 'Endpoint not found')));

/* ---------------------- Static frontend (production) ----------------------- */

const distDir = path.join(__dirname, '..', 'dist');

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  // SPA fallback — anything not matched above serves the app shell.
  app.use((_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

/* ----------------------------- Error handling ------------------------------ */

app.use((error, _req, res, _next) => {
  const status = error.status || 500;

  if (status >= 500) {
    console.error('💥 Unhandled error:', error);
  }

  res.status(status).json({
    message: status >= 500 ? 'Something went wrong on our end' : error.message
  });
});

const server = app.listen(PORT, () => {
  console.log(`🚀 WorkPulse API listening on http://localhost:${PORT}`);
  console.log(`🗄️  Database: ${DB_PATH}`);
  if (!fs.existsSync(distDir)) {
    console.log('ℹ️  No dist/ build found — run the Vite dev server for the frontend');
  }
});

const shutdown = () => {
  console.log('\n👋 Shutting down…');
  server.close(() => {
    db.close();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
