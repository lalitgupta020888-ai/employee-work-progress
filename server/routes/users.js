const express = require('express');

const { db, newId, now, publicUser } = require('../db');
const { ApiError, hashPassword, requireAuth, requireRole, validate } = require('../security');
const { createManagerSchema, createEmployeeSchema, resetPasswordSchema } = require('../schemas');
const { ROLES } = require('../../shared/constants.json');

const router = express.Router();

router.use(requireAuth);

/* ------------------------------- Directory --------------------------------- */

/**
 * Role-scoped people list.
 *   admin   → everyone in their organisation (optionally filtered by ?role=)
 *   manager → only their own direct reports
 *   employee→ not permitted
 */
router.get('/', (req, res) => {
  const { user } = req;

  if (user.role === ROLES.EMPLOYEE) {
    throw new ApiError(403, 'You do not have permission to list people');
  }

  if (user.role === ROLES.MANAGER) {
    const team = db.all(
      `SELECT * FROM users
        WHERE org_id = ? AND role = ? AND manager_id = ?
        ORDER BY name COLLATE NOCASE`,
      [user.orgId, ROLES.EMPLOYEE, user.id]
    );
    return res.json({ users: team.map(publicUser) });
  }

  const role = req.query.role;
  if (role && !Object.values(ROLES).includes(role)) {
    throw new ApiError(400, 'Unknown role filter');
  }

  const rows = role
    ? db.all(
        'SELECT * FROM users WHERE org_id = ? AND role = ? ORDER BY name COLLATE NOCASE',
        [user.orgId, role]
      )
    : db.all('SELECT * FROM users WHERE org_id = ? ORDER BY name COLLATE NOCASE', [user.orgId]);

  return res.json({ users: rows.map(publicUser) });
});

/* ------------------------------ Provisioning ------------------------------- */

const insertUser = async (actor, body, role) => {
  const usernameTaken = db.get('SELECT 1 FROM users WHERE username = ? COLLATE NOCASE', [
    body.username
  ]);
  if (usernameTaken) throw new ApiError(409, 'That username is already taken');

  if (body.employeeId) {
    const idTaken = db.get(
      'SELECT 1 FROM users WHERE org_id = ? AND employee_id = ? COLLATE NOCASE',
      [actor.orgId, body.employeeId]
    );
    if (idTaken) throw new ApiError(409, 'That employee ID already exists in your organisation');
  }

  const passwordHash = await hashPassword(body.password);
  const id = newId();

  db.run(
    `INSERT INTO users (id, org_id, username, password_hash, role, name, email,
                        employee_id, department, manager_id, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      actor.orgId,
      body.username,
      passwordHash,
      role,
      body.name,
      body.email || '',
      body.employeeId || '',
      body.department,
      role === ROLES.EMPLOYEE ? actor.id : null,
      actor.id,
      now()
    ]
  );

  console.log(`👤 ${role} created: ${body.username} by ${actor.username}`);
  return publicUser(db.get('SELECT * FROM users WHERE id = ?', [id]));
};

/** Admin → manager. */
router.post(
  '/managers',
  requireRole(ROLES.ADMIN),
  validate(createManagerSchema),
  async (req, res) => {
    const user = await insertUser(req.user, req.body, ROLES.MANAGER);
    res.status(201).json({ user, message: 'Manager account created successfully' });
  }
);

/** Manager → employee (always reporting to the creating manager). */
router.post(
  '/employees',
  requireRole(ROLES.MANAGER),
  validate(createEmployeeSchema),
  async (req, res) => {
    const user = await insertUser(req.user, req.body, ROLES.EMPLOYEE);
    res.status(201).json({ user, message: 'Employee account created successfully' });
  }
);

/* ---------------------------- Password resets ------------------------------ */

/**
 * Administrative reset. An admin may reset any non-admin in their organisation;
 * a manager may reset only their own direct reports. Bumping token_version
 * signs the target out of every existing session.
 */
router.post(
  '/:id/reset-password',
  requireRole(ROLES.ADMIN, ROLES.MANAGER),
  validate(resetPasswordSchema),
  async (req, res) => {
    const { user: actor } = req;
    const target = db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);

    if (!target || target.org_id !== actor.orgId) throw new ApiError(404, 'Account not found');

    const permitted =
      actor.role === ROLES.ADMIN
        ? target.role !== ROLES.ADMIN
        : target.role === ROLES.EMPLOYEE && target.manager_id === actor.id;

    if (!permitted) {
      throw new ApiError(403, 'You do not have permission to reset this password');
    }

    const passwordHash = await hashPassword(req.body.newPassword);
    db.run(
      `UPDATE users
          SET password_hash = ?, password_updated_at = ?, token_version = token_version + 1
        WHERE id = ?`,
      [passwordHash, now(), target.id]
    );

    console.log(`🔑 Password reset for ${target.username} by ${actor.username}`);
    res.json({ message: `Password reset for ${target.name}` });
  }
);

module.exports = router;
