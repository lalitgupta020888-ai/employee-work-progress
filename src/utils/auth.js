/**
 * Multi-organisation auth + data store (localStorage backed).
 *
 * Provisioning chain:
 *   Admin  — self-registers together with their organisation
 *   Manager— created by an Admin, scoped to the Admin's organisation
 *   Employee— created by a Manager, scoped to that Manager (and the organisation)
 *
 * Visibility:
 *   Employee sees only their own submissions
 *   Manager  sees submissions from the employees they created
 *   Admin    sees every submission in their organisation
 *
 * NOTE: passwords are stored as-is in localStorage. This is a client-only
 * demo store — do not use this module as-is against real credentials.
 */

const SESSION_KEY = 'work_progress_session';
const USERS_KEY = 'work_progress_users';
const ORGS_KEY = 'work_progress_orgs';
const SUBMISSIONS_KEY = 'work_progress_submissions';
const VERSION_KEY = 'work_progress_schema_version';

const SCHEMA_VERSION = 2;

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  EMPLOYEE: 'employee'
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.EMPLOYEE]: 'Employee'
};

export const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations',
  'Support'
];

export const INDUSTRIES = [
  'Information Technology',
  'Software & SaaS',
  'Consulting',
  'Manufacturing',
  'Healthcare',
  'Education',
  'Finance & Banking',
  'Retail & E-commerce',
  'Logistics',
  'Media & Advertising',
  'Other'
];

export const COMPANY_SIZES = [
  '1–10 employees',
  '11–50 employees',
  '51–200 employees',
  '201–500 employees',
  '500+ employees'
];

/* ------------------------------------------------------------------ */
/* Storage helpers                                                     */
/* ------------------------------------------------------------------ */

const read = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`⚠️ Could not read "${key}" from storage:`, error);
    return fallback;
  }
};

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const normalise = (value = '') => value.trim().toLowerCase();

/* ------------------------------------------------------------------ */
/* Bootstrap + migration                                               */
/* ------------------------------------------------------------------ */

const DEMO_ORG_ID = 'org-demo';

const seedDemoOrganisation = (users, submissions) => {
  const organisations = read(ORGS_KEY);

  if (!organisations.some((org) => org.id === DEMO_ORG_ID)) {
    organisations.push({
      id: DEMO_ORG_ID,
      name: 'Northwind Labs',
      industry: 'Software & SaaS',
      size: '51–200 employees',
      website: 'northwindlabs.example',
      location: 'Bengaluru, India',
      createdAt: new Date().toISOString()
    });
    write(ORGS_KEY, organisations);
  }

  // Legacy installs carry demo accounts without an organisation — adopt them.
  const demoAdmin = users.find((u) => u.username === 'admin');
  const demoManager = users.find((u) => u.username === 'manager');

  if (!demoAdmin) {
    users.push({
      id: 'user-demo-admin',
      orgId: DEMO_ORG_ID,
      username: 'admin',
      password: 'admin123',
      role: ROLES.ADMIN,
      name: 'Aarav Mehta',
      email: 'admin@northwindlabs.example',
      createdAt: new Date().toISOString()
    });
  }

  const managerId = demoManager?.id ?? 'user-demo-manager';
  if (!demoManager) {
    users.push({
      id: managerId,
      orgId: DEMO_ORG_ID,
      username: 'manager',
      password: 'manager123',
      role: ROLES.MANAGER,
      name: 'Priya Nair',
      email: 'manager@northwindlabs.example',
      department: 'Engineering',
      createdAt: new Date().toISOString()
    });
  }

  if (!users.some((u) => u.username === 'employee')) {
    users.push({
      id: 'user-demo-employee',
      orgId: DEMO_ORG_ID,
      username: 'employee',
      password: 'employee123',
      role: ROLES.EMPLOYEE,
      name: 'Rohan Verma',
      email: 'employee@northwindlabs.example',
      employeeId: 'EMP-1001',
      department: 'Engineering',
      managerId,
      createdAt: new Date().toISOString()
    });
  }

  // Backfill tenancy on anything that predates this schema.
  users.forEach((user) => {
    if (!user.orgId) user.orgId = DEMO_ORG_ID;
    if (user.role === ROLES.EMPLOYEE && !user.managerId) user.managerId = managerId;
  });

  submissions.forEach((submission) => {
    if (!submission.orgId) submission.orgId = DEMO_ORG_ID;
    if (!submission.managerId) {
      const author = users.find((u) => u.id === submission.employeeId);
      submission.managerId = author?.managerId ?? managerId;
    }
  });

  write(USERS_KEY, users);
  write(SUBMISSIONS_KEY, submissions);
};

/** Idempotent store bootstrap — safe to call on every app start. */
export const initializeStore = () => {
  const version = Number(localStorage.getItem(VERSION_KEY) || 0);
  const users = read(USERS_KEY);
  const submissions = read(SUBMISSIONS_KEY);

  seedDemoOrganisation(users, submissions);

  if (version !== SCHEMA_VERSION) {
    console.log(`🗃️ Store migrated to schema v${SCHEMA_VERSION}`);
    localStorage.setItem(VERSION_KEY, String(SCHEMA_VERSION));
  }
};

/* ------------------------------------------------------------------ */
/* Organisations                                                       */
/* ------------------------------------------------------------------ */

export const getOrganizations = () => read(ORGS_KEY);

export const getOrganization = (orgId) =>
  read(ORGS_KEY).find((org) => org.id === orgId) || null;

export const updateOrganization = (orgId, details) => {
  const organisations = read(ORGS_KEY);
  const index = organisations.findIndex((org) => org.id === orgId);
  if (index === -1) return { success: false, message: 'Organisation not found' };

  organisations[index] = { ...organisations[index], ...details };
  write(ORGS_KEY, organisations);
  return { success: true, message: 'Organisation details updated', organization: organisations[index] };
};

/* ------------------------------------------------------------------ */
/* Registration + sessions                                             */
/* ------------------------------------------------------------------ */

/**
 * Public sign-up: creates an organisation and its first administrator.
 */
export const registerOrganization = (payload) => {
  const users = read(USERS_KEY);
  const organisations = read(ORGS_KEY);

  if (users.some((u) => normalise(u.username) === normalise(payload.username))) {
    return { success: false, message: 'That username is already taken' };
  }

  if (organisations.some((org) => normalise(org.name) === normalise(payload.organizationName))) {
    return { success: false, message: 'An organisation with this name is already registered' };
  }

  const organization = {
    id: newId(),
    name: payload.organizationName.trim(),
    industry: payload.industry,
    size: payload.size,
    website: payload.website?.trim() || '',
    location: payload.location?.trim() || '',
    createdAt: new Date().toISOString()
  };

  const admin = {
    id: newId(),
    orgId: organization.id,
    username: payload.username.trim(),
    password: payload.password,
    role: ROLES.ADMIN,
    name: payload.adminName.trim(),
    email: payload.email?.trim() || '',
    createdAt: new Date().toISOString()
  };

  organisations.push(organization);
  users.push(admin);
  write(ORGS_KEY, organisations);
  write(USERS_KEY, users);

  console.log('🏢 Organisation registered:', organization.name);
  return { success: true, message: 'Organisation registered successfully', organization, user: admin };
};

export const login = (username, password) => {
  const users = read(USERS_KEY);
  const user = users.find(
    (u) => normalise(u.username) === normalise(username) && u.password === password
  );

  if (!user) return null;

  write(SESSION_KEY, { userId: user.id });
  return hydrate(user);
};

export const logout = () => localStorage.removeItem(SESSION_KEY);

/** Combine the stored user record with its organisation for convenient reads. */
const hydrate = (user) => {
  if (!user) return null;
  const organization = getOrganization(user.orgId);
  return {
    userId: user.id,
    username: user.username,
    role: user.role,
    name: user.name,
    email: user.email || '',
    department: user.department || '',
    employeeId: user.employeeId || '',
    managerId: user.managerId || null,
    orgId: user.orgId,
    orgName: organization?.name || 'Organisation',
    organization
  };
};

/** Always re-reads from the user table, so profile edits show up immediately. */
export const getCurrentUser = () => {
  const session = read(SESSION_KEY, null);
  if (!session?.userId) return null;

  const user = read(USERS_KEY).find((u) => u.id === session.userId);
  if (!user) {
    logout();
    return null;
  }
  return hydrate(user);
};

export const isAuthenticated = () => getCurrentUser() !== null;

export const hasRole = (role) => getCurrentUser()?.role === role;

export const homePathForRole = (role) =>
  role === ROLES.ADMIN ? '/admin' : role === ROLES.MANAGER ? '/manager' : '/employee';

/* ------------------------------------------------------------------ */
/* User provisioning                                                   */
/* ------------------------------------------------------------------ */

const createUser = (actor, data, role) => {
  const users = read(USERS_KEY);

  if (users.some((u) => normalise(u.username) === normalise(data.username))) {
    return { success: false, message: 'That username is already taken' };
  }

  if (
    data.employeeId &&
    users.some(
      (u) => u.orgId === actor.orgId && normalise(u.employeeId || '') === normalise(data.employeeId)
    )
  ) {
    return { success: false, message: 'That employee ID already exists in your organisation' };
  }

  const user = {
    id: newId(),
    orgId: actor.orgId,
    username: data.username.trim(),
    password: data.password,
    role,
    name: data.name.trim(),
    email: data.email?.trim() || '',
    employeeId: data.employeeId?.trim() || '',
    department: data.department,
    managerId: role === ROLES.EMPLOYEE ? actor.userId : null,
    createdBy: actor.userId,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  write(USERS_KEY, users);

  console.log(`👤 ${ROLE_LABELS[role]} created:`, user.username);
  return { success: true, message: `${ROLE_LABELS[role]} account created successfully`, user };
};

/** Admin-only: add a manager to the admin's organisation. */
export const createManager = (actor, data) => {
  if (actor?.role !== ROLES.ADMIN) {
    return { success: false, message: 'Only an administrator can create managers' };
  }
  return createUser(actor, data, ROLES.MANAGER);
};

/** Manager-only: add an employee reporting to that manager. */
export const createEmployee = (actor, data) => {
  if (actor?.role !== ROLES.MANAGER) {
    return { success: false, message: 'Only a manager can create employees' };
  }
  return createUser(actor, data, ROLES.EMPLOYEE);
};

export const getUsersByOrg = (orgId, role) =>
  read(USERS_KEY).filter((u) => u.orgId === orgId && (!role || u.role === role));

/** Employees reporting to a specific manager. */
export const getTeamMembers = (managerId) =>
  read(USERS_KEY).filter((u) => u.role === ROLES.EMPLOYEE && u.managerId === managerId);

export const getUserById = (userId) => read(USERS_KEY).find((u) => u.id === userId) || null;

/* ------------------------------------------------------------------ */
/* Passwords                                                           */
/* ------------------------------------------------------------------ */

/** Self-service change — requires the current password. */
export const changePassword = (userId, currentPassword, newPassword) => {
  const users = read(USERS_KEY);
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) return { success: false, message: 'Account not found' };

  if (users[index].password !== currentPassword) {
    return { success: false, message: 'Your current password is incorrect' };
  }
  if (currentPassword === newPassword) {
    return { success: false, message: 'New password must be different from the current one' };
  }

  users[index] = { ...users[index], password: newPassword, passwordUpdatedAt: new Date().toISOString() };
  write(USERS_KEY, users);

  console.log('🔑 Password updated for', users[index].username);
  return { success: true, message: 'Password updated successfully' };
};

/**
 * Administrative reset. An admin may reset managers and employees in their own
 * organisation; a manager may reset only their own direct reports.
 */
export const resetPassword = (actor, targetUserId, newPassword) => {
  const users = read(USERS_KEY);
  const index = users.findIndex((u) => u.id === targetUserId);
  if (index === -1) return { success: false, message: 'Account not found' };

  const target = users[index];
  const sameOrg = target.orgId === actor.orgId;

  const permitted =
    (actor.role === ROLES.ADMIN && sameOrg && target.role !== ROLES.ADMIN) ||
    (actor.role === ROLES.MANAGER && sameOrg && target.managerId === actor.userId);

  if (!permitted) {
    return { success: false, message: 'You do not have permission to reset this password' };
  }

  users[index] = { ...target, password: newPassword, passwordUpdatedAt: new Date().toISOString() };
  write(USERS_KEY, users);

  console.log('🔑 Password reset for', target.username, 'by', actor.username);
  return { success: true, message: `Password reset for ${target.name}` };
};

/** Profile fields a user may edit about themselves. */
export const updateProfile = (userId, details) => {
  const users = read(USERS_KEY);
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) return { success: false, message: 'Account not found' };

  users[index] = {
    ...users[index],
    name: details.name?.trim() || users[index].name,
    email: details.email?.trim() ?? users[index].email
  };
  write(USERS_KEY, users);
  return { success: true, message: 'Profile updated', user: users[index] };
};

/* ------------------------------------------------------------------ */
/* Submissions                                                         */
/* ------------------------------------------------------------------ */

export const saveSubmission = (user, data) => {
  const submissions = read(SUBMISSIONS_KEY);
  const submission = {
    id: newId(),
    orgId: user.orgId,
    employeeId: user.userId,
    managerId: user.managerId || null,
    employeeName: data.employeeName,
    employeeIdNumber: data.employeeIdNumber,
    department: data.department,
    workDescription: data.workDescription,
    tasksCompleted: data.tasksCompleted,
    additionalNotes: data.additionalNotes || '',
    submittedAt: new Date().toISOString()
  };

  submissions.push(submission);
  write(SUBMISSIONS_KEY, submissions);
  return submission;
};

/**
 * Role-scoped read. Always filtered to the caller's organisation first, so no
 * record can leak between tenants.
 */
export const getSubmissions = (user) => {
  if (!user) return [];

  const submissions = read(SUBMISSIONS_KEY)
    .filter((s) => s.orgId === user.orgId)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  if (user.role === ROLES.ADMIN) return submissions;
  if (user.role === ROLES.MANAGER) return submissions.filter((s) => s.managerId === user.userId);
  return submissions.filter((s) => s.employeeId === user.userId);
};
