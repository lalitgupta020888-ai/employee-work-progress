const express = require('express');
const rateLimit = require('express-rate-limit');

const { db, newId, now, transaction, publicUser, publicOrganization } = require('../db');
const {
  ApiError,
  clearSessionCookie,
  hashPassword,
  requireAuth,
  setSessionCookie,
  validate,
  verifyPassword
} = require('../security');
const {
  registerOrganizationSchema,
  loginSchema,
  changePasswordSchema
} = require('../schemas');
const { ROLES } = require('../../shared/constants.json');

const router = express.Router();

/** Throttles credential guessing and sign-up spam. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT || 20),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts — please try again in a few minutes' }
});

/** Session payload shared by register / login / me. */
const sessionPayload = (userRow) => ({
  user: publicUser(userRow),
  organization: publicOrganization(
    db.get('SELECT * FROM organizations WHERE id = ?', [userRow.org_id])
  )
});

/* ---------------- Register an organisation + its first admin ---------------- */

router.post(
  '/register-organization',
  authLimiter,
  validate(registerOrganizationSchema),
  async (req, res) => {
    const body = req.body;

    const nameTaken = db.get('SELECT 1 FROM organizations WHERE name = ? COLLATE NOCASE', [
      body.organizationName
    ]);
    if (nameTaken) throw new ApiError(409, 'An organisation with this name is already registered');

    const usernameTaken = db.get('SELECT 1 FROM users WHERE username = ? COLLATE NOCASE', [
      body.username
    ]);
    if (usernameTaken) throw new ApiError(409, 'That username is already taken');

    const passwordHash = await hashPassword(body.password);
    const orgId = newId();
    const adminId = newId();
    const timestamp = now();

    transaction(() => {
      db.run(
        `INSERT INTO organizations (id, name, industry, size, website, location, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orgId, body.organizationName, body.industry, body.size, body.website, body.location, timestamp]
      );

      db.run(
        `INSERT INTO users (id, org_id, username, password_hash, role, name, email, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [adminId, orgId, body.username, passwordHash, ROLES.ADMIN, body.adminName, body.email, timestamp]
      );
    });

    const userRow = db.get('SELECT * FROM users WHERE id = ?', [adminId]);
    setSessionCookie(res, userRow);

    console.log(`🏢 Organisation registered: ${body.organizationName}`);
    res.status(201).json(sessionPayload(userRow));
  }
);

/* ---------------------------------- Login ---------------------------------- */

router.post('/login', authLimiter, validate(loginSchema), async (req, res) => {
  const { username, password } = req.body;

  const userRow = db.get('SELECT * FROM users WHERE username = ? COLLATE NOCASE', [username]);

  // Hash a dummy value when the user is unknown so timing does not reveal
  // whether a username exists.
  const valid = userRow
    ? await verifyPassword(password, userRow.password_hash)
    : await verifyPassword(password, '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi');

  if (!userRow || !valid) throw new ApiError(401, 'Invalid username or password');

  setSessionCookie(res, userRow);
  console.log(`🔐 Signed in: ${userRow.username} (${userRow.role})`);
  res.json(sessionPayload(userRow));
});

/* --------------------------------- Logout ---------------------------------- */

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ message: 'Signed out' });
});

/* ------------------------------- Current user ------------------------------ */

router.get('/me', requireAuth, (req, res) => {
  res.json(sessionPayload(req.userRow));
});

/* ----------------------------- Change password ----------------------------- */

router.post(
  '/change-password',
  requireAuth,
  validate(changePasswordSchema),
  async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const valid = await verifyPassword(currentPassword, req.userRow.password_hash);
    if (!valid) throw new ApiError(400, 'Your current password is incorrect');

    if (currentPassword === newPassword) {
      throw new ApiError(400, 'New password must be different from the current one');
    }

    const passwordHash = await hashPassword(newPassword);
    db.run(
      `UPDATE users
          SET password_hash = ?, password_updated_at = ?, token_version = token_version + 1
        WHERE id = ?`,
      [passwordHash, now(), req.user.id]
    );

    // Re-issue the cookie so the user stays signed in on this device only.
    const refreshed = db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    setSessionCookie(res, refreshed);

    console.log(`🔑 Password changed: ${req.user.username}`);
    res.json({ message: 'Password updated successfully' });
  }
);

module.exports = router;
