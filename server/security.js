const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { db, publicUser, DATA_DIR } = require('./db');

const BCRYPT_COST = 12;
const TOKEN_TTL = '8h';
const COOKIE_NAME = 'wp_session';
const IS_PROD = process.env.NODE_ENV === 'production';

/* ------------------------------------------------------------------ */
/* Signing secret                                                      */
/* ------------------------------------------------------------------ */

/**
 * Prefers JWT_SECRET from the environment. For local development it falls back
 * to a secret generated once and kept in the data directory, so restarting the
 * server does not sign everyone out.
 */
const resolveSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;

  if (IS_PROD) {
    throw new Error(
      'JWT_SECRET must be set in production. Generate one with:\n' +
        "  node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
    );
  }

  const secretPath = path.join(DATA_DIR, '.jwt-secret');
  if (fs.existsSync(secretPath)) return fs.readFileSync(secretPath, 'utf8').trim();

  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(secretPath, generated, { mode: 0o600 });
  console.warn('⚠️  No JWT_SECRET set — generated a development secret in server/data/.jwt-secret');
  return generated;
};

const JWT_SECRET = resolveSecret();

/* ------------------------------------------------------------------ */
/* Passwords + tokens                                                  */
/* ------------------------------------------------------------------ */

const hashPassword = (plain) => bcrypt.hash(plain, BCRYPT_COST);

const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);

const signToken = (user) =>
  jwt.sign(
    { sub: user.id, role: user.role, orgId: user.org_id, tv: user.token_version },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: IS_PROD,
  path: '/',
  maxAge: 8 * 60 * 60 * 1000
});

const setSessionCookie = (res, user) => res.cookie(COOKIE_NAME, signToken(user), cookieOptions());

const clearSessionCookie = (res) =>
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });

/* ------------------------------------------------------------------ */
/* Errors                                                              */
/* ------------------------------------------------------------------ */

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* ------------------------------------------------------------------ */
/* Middleware                                                          */
/* ------------------------------------------------------------------ */

/**
 * Validates the session cookie and re-reads the user from the database on every
 * request, so role changes, deletions and password changes take effect at once.
 */
const requireAuth = (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next(new ApiError(401, 'You are not signed in'));

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return next(new ApiError(401, 'Your session has expired — please sign in again'));
  }

  const row = db.get('SELECT * FROM users WHERE id = ?', [payload.sub]);
  if (!row) return next(new ApiError(401, 'Your account no longer exists'));

  // A password change invalidates tokens issued before it.
  if (row.token_version !== payload.tv) {
    return next(new ApiError(401, 'Your password changed — please sign in again'));
  }

  req.user = publicUser(row);
  req.userRow = row;
  return next();
};

const requireRole =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : next(new ApiError(403, 'You do not have permission to perform this action'));

/** Parses `req.body` with a zod schema, replacing it with the typed result. */
const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const [issue] = result.error.issues;
    return next(new ApiError(400, issue?.message || 'Invalid request'));
  }
  req.body = result.data;
  return next();
};

module.exports = {
  ApiError,
  COOKIE_NAME,
  clearSessionCookie,
  hashPassword,
  requireAuth,
  requireRole,
  setSessionCookie,
  validate,
  verifyPassword
};
