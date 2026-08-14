const express = require('express');

const { db, newId, now, publicSubmission } = require('../db');
const { requireAuth, requireRole, validate } = require('../security');
const { createSubmissionSchema } = require('../schemas');
const { ROLES } = require('../../shared/constants.json');

const router = express.Router();

router.use(requireAuth);

/**
 * Role-scoped feed. Every query is bounded by the caller's organisation first,
 * so records cannot cross tenants.
 *   employee → their own submissions
 *   manager  → submissions from their direct reports
 *   admin    → everything in the organisation
 */
router.get('/', (req, res) => {
  const { user } = req;
  const base = `SELECT * FROM submissions WHERE org_id = ?`;

  let rows;
  if (user.role === ROLES.ADMIN) {
    rows = db.all(`${base} ORDER BY submitted_at DESC`, [user.orgId]);
  } else if (user.role === ROLES.MANAGER) {
    rows = db.all(`${base} AND manager_id = ? ORDER BY submitted_at DESC`, [user.orgId, user.id]);
  } else {
    rows = db.all(`${base} AND employee_id = ? ORDER BY submitted_at DESC`, [user.orgId, user.id]);
  }

  res.json({ submissions: rows.map(publicSubmission) });
});

/**
 * Only employees file submissions. Identity fields are taken from the signed-in
 * account rather than the request body, so they cannot be spoofed.
 */
router.post('/', requireRole(ROLES.EMPLOYEE), validate(createSubmissionSchema), (req, res) => {
  const { user } = req;
  const body = req.body;
  const id = newId();

  db.run(
    `INSERT INTO submissions (id, org_id, employee_id, manager_id, employee_name,
                              employee_id_number, department, work_description,
                              tasks_completed, additional_notes, submitted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      user.orgId,
      user.id,
      user.managerId,
      user.name,
      user.employeeId,
      body.department,
      body.workDescription,
      JSON.stringify(body.tasksCompleted),
      body.additionalNotes,
      now()
    ]
  );

  console.log(`📝 Submission filed by ${user.username}`);
  res
    .status(201)
    .json({ submission: publicSubmission(db.get('SELECT * FROM submissions WHERE id = ?', [id])) });
});

module.exports = router;
