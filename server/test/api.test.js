/**
 * End-to-end API checks. Boots the real server against a throwaway database,
 * exercises the provisioning chain, tenancy isolation and password rules, then
 * tears everything down.
 *
 *   npm run test:api
 */
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const PORT = 4123;
const BASE = `http://localhost:${PORT}`;
const DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'workpulse-test-'));

let failures = 0;
let checks = 0;

const check = (label, condition) => {
  checks += 1;
  if (!condition) failures += 1;
  console.log(`${condition ? '  ok  ' : ' FAIL '} ${label}`);
};

/* ----------------------------- HTTP helpers ------------------------------- */

const request = async (method, url, { body, cookie } = {}) => {
  const response = await fetch(`${BASE}${url}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(cookie ? { cookie } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }

  const setCookie = response.headers.getSetCookie?.() || [];
  const rawSession = setCookie.find((entry) => entry.startsWith('wp_session='));
  const session = rawSession?.split(';')[0];

  return { status: response.status, body: json, cookie: session, rawCookie: rawSession };
};

const get = (url, cookie) => request('GET', url, { cookie });
const post = (url, body, cookie) => request('POST', url, { body, cookie });

const waitForServer = async () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Server did not start in time');
};

/* --------------------------------- Suite ---------------------------------- */

const run = async () => {
  // ---------- unauthenticated surface ----------
  check('health responds', (await get('/api/health')).body.status === 'ok');
  check('/me rejects anonymous callers', (await get('/api/auth/me')).status === 401);
  check('submissions reject anonymous callers', (await get('/api/submissions')).status === 401);
  check('users list rejects anonymous callers', (await get('/api/users')).status === 401);

  // ---------- demo tenant ----------
  const demoAdminLogin = await post('/api/auth/login', { username: 'admin', password: 'admin123' });
  check('demo admin signs in', demoAdminLogin.status === 200);
  check('session cookie is issued', Boolean(demoAdminLogin.cookie));
  check(
    'session cookie is HttpOnly (unreadable from JavaScript)',
    /httponly/i.test(demoAdminLogin.rawCookie || '')
  );
  check('session cookie is SameSite=Lax', /samesite=lax/i.test(demoAdminLogin.rawCookie || ''));
  check(
    'the JWT itself is never echoed in the response body',
    !JSON.stringify(demoAdminLogin.body).includes('eyJ')
  );
  const demoAdmin = demoAdminLogin.cookie;

  check(
    'password hash never leaves the server',
    !JSON.stringify(demoAdminLogin.body).toLowerCase().includes('password')
  );

  check(
    'wrong password is rejected',
    (await post('/api/auth/login', { username: 'admin', password: 'wrong-one' })).status === 401
  );
  check(
    'unknown user is rejected with the same message',
    (await post('/api/auth/login', { username: 'nobody', password: 'whatever' })).body.message ===
      'Invalid username or password'
  );

  const demoMgr = (await post('/api/auth/login', { username: 'manager', password: 'manager123' }))
    .cookie;
  const demoEmp = (await post('/api/auth/login', { username: 'employee', password: 'employee123' }))
    .cookie;

  // ---------- registration ----------
  const acmeReg = await post('/api/auth/register-organization', {
    organizationName: 'Acme Corp',
    industry: 'Consulting',
    size: '11–50 employees',
    website: 'acme.test',
    location: 'Pune',
    adminName: 'Neha Sharma',
    email: 'neha@acme.test',
    username: 'neha',
    password: 'acme12345'
  });
  check('organisation registers', acmeReg.status === 201);
  check('registration signs the admin in', Boolean(acmeReg.cookie));
  check('registration returns the organisation', acmeReg.body.organization?.name === 'Acme Corp');
  const acmeAdmin = acmeReg.cookie;

  const dupOrg = await post('/api/auth/register-organization', {
    organizationName: 'acme corp',
    industry: 'Consulting',
    size: '11–50 employees',
    adminName: 'Someone Else',
    email: 'x@acme.test',
    username: 'someoneelse',
    password: 'acme12345'
  });
  check('duplicate org name rejected (case-insensitive)', dupOrg.status === 409);

  const dupUser = await post('/api/auth/register-organization', {
    organizationName: 'Different Ltd',
    industry: 'Consulting',
    size: '11–50 employees',
    adminName: 'Neha Two',
    email: 'n2@acme.test',
    username: 'NEHA',
    password: 'acme12345'
  });
  check('duplicate username rejected (case-insensitive)', dupUser.status === 409);

  // ---------- input validation ----------
  const shortPw = await post('/api/auth/register-organization', {
    organizationName: 'Tiny Ltd',
    industry: 'Consulting',
    size: '11–50 employees',
    adminName: 'Tiny Admin',
    email: 'tiny@x.test',
    username: 'tinyadmin',
    password: '123'
  });
  check('short password rejected', shortPw.status === 400);

  const badIndustry = await post('/api/auth/register-organization', {
    organizationName: 'Bad Ltd',
    industry: 'Not A Real Industry',
    size: '11–50 employees',
    adminName: 'Bad Admin',
    email: 'bad@x.test',
    username: 'badadmin',
    password: 'goodpassword'
  });
  check('unknown industry rejected', badIndustry.status === 400);

  // ---------- provisioning chain ----------
  check(
    'employee cannot create a manager',
    (await post('/api/users/managers', { name: 'X Y', username: 'xy1', email: '', department: 'Sales', password: 'password1' }, demoEmp)).status === 403
  );
  check(
    'manager cannot create a manager',
    (await post('/api/users/managers', { name: 'X Y', username: 'xy2', email: '', department: 'Sales', password: 'password1' }, demoMgr)).status === 403
  );

  const mgrCreate = await post(
    '/api/users/managers',
    { name: 'Vikram Rao', username: 'vikram', email: 'vikram@acme.test', department: 'Sales', password: 'mgr12345' },
    acmeAdmin
  );
  check('admin creates a manager', mgrCreate.status === 201);
  const acmeMgrId = mgrCreate.body.user.id;

  check(
    'admin cannot create an employee directly',
    (await post('/api/users/employees', { name: 'Nope Person', username: 'nope1', email: '', department: 'Sales', employeeId: 'E-1', password: 'password1' }, acmeAdmin)).status === 403
  );

  const acmeMgr = (await post('/api/auth/login', { username: 'vikram', password: 'mgr12345' }))
    .cookie;

  const empCreate = await post(
    '/api/users/employees',
    { name: 'Sana Iqbal', username: 'sana', email: '', department: 'Sales', employeeId: 'ACME-01', password: 'emp12345' },
    acmeMgr
  );
  check('manager creates an employee', empCreate.status === 201);
  check('employee reports to the creating manager', empCreate.body.user.managerId === acmeMgrId);
  const acmeEmpId = empCreate.body.user.id;

  check(
    'duplicate employee ID in same org rejected',
    (await post('/api/users/employees', { name: 'Dup Person', username: 'dupe', email: '', department: 'Sales', employeeId: 'acme-01', password: 'password1' }, acmeMgr)).status === 409
  );

  let acmeEmp = (await post('/api/auth/login', { username: 'sana', password: 'emp12345' })).cookie;

  // ---------- submissions ----------
  const submission = await post(
    '/api/submissions',
    {
      department: 'Sales',
      workDescription: 'Closed two enterprise deals',
      tasksCompleted: ['Client Meeting'],
      additionalNotes: '',
      // Attempt to spoof identity — the server must ignore these.
      employeeName: 'Someone Important',
      employeeIdNumber: 'FAKE-999',
      employeeId: 'some-other-user'
    },
    acmeEmp
  );
  check('employee files a submission', submission.status === 201);
  check(
    'SPOOFING: identity is taken from the session, not the body',
    submission.body.submission.employeeName === 'Sana Iqbal' &&
      submission.body.submission.employeeIdNumber === 'ACME-01'
  );

  check(
    'manager cannot file a submission',
    (await post('/api/submissions', { department: 'Sales', workDescription: 'x', tasksCompleted: ['Testing'] }, acmeMgr)).status === 403
  );
  check(
    'submission with no tasks rejected',
    (await post('/api/submissions', { department: 'Sales', workDescription: 'x', tasksCompleted: [] }, acmeEmp)).status === 400
  );

  // ---------- visibility ----------
  check('employee sees own submission', (await get('/api/submissions', acmeEmp)).body.submissions.length === 1);
  check('manager sees their team submission', (await get('/api/submissions', acmeMgr)).body.submissions.length === 1);
  check('admin sees the org submission', (await get('/api/submissions', acmeAdmin)).body.submissions.length === 1);

  check(
    'TENANCY: other org admin sees no Acme submissions',
    (await get('/api/submissions', demoAdmin)).body.submissions.length === 0
  );
  check(
    'TENANCY: other org manager sees no Acme submissions',
    (await get('/api/submissions', demoMgr)).body.submissions.length === 0
  );

  // ---------- directory scoping ----------
  check('employee cannot list people', (await get('/api/users', acmeEmp)).status === 403);

  const mgrList = await get('/api/users', acmeMgr);
  check(
    'manager only sees their own reports',
    mgrList.body.users.length === 1 && mgrList.body.users[0].id === acmeEmpId
  );

  const adminList = await get('/api/users', acmeAdmin);
  check(
    'TENANCY: admin directory contains only their org',
    adminList.body.users.length === 3 && adminList.body.users.every((u) => u.orgId === acmeReg.body.organization.id)
  );
  check(
    'directory never exposes password hashes',
    !JSON.stringify(adminList.body).toLowerCase().includes('hash')
  );

  // ---------- cross-tenant password attacks ----------
  check(
    'CROSS-ORG: demo admin cannot reset an Acme manager',
    (await post(`/api/users/${acmeMgrId}/reset-password`, { newPassword: 'hacked123' }, demoAdmin)).status === 404
  );
  check(
    'CROSS-ORG: demo manager cannot reset an Acme employee',
    (await post(`/api/users/${acmeEmpId}/reset-password`, { newPassword: 'hacked123' }, demoMgr)).status === 404
  );
  check(
    'employee cannot reset anyone',
    (await post(`/api/users/${acmeMgrId}/reset-password`, { newPassword: 'hacked123' }, acmeEmp)).status === 403
  );

  const acmeAdminId = adminList.body.users.find((u) => u.role === 'admin').id;
  check(
    'admin cannot reset another admin',
    (await post(`/api/users/${acmeAdminId}/reset-password`, { newPassword: 'hacked123' }, acmeAdmin)).status === 403
  );

  // ---------- self-service password change ----------
  check(
    'wrong current password rejected',
    (await post('/api/auth/change-password', { currentPassword: 'nope1234', newPassword: 'brandnew1' }, acmeEmp)).status === 400
  );
  check(
    'reusing the same password rejected',
    (await post('/api/auth/change-password', { currentPassword: 'emp12345', newPassword: 'emp12345' }, acmeEmp)).status === 400
  );

  const staleCookie = acmeEmp;
  const changed = await post(
    '/api/auth/change-password',
    { currentPassword: 'emp12345', newPassword: 'brandnew1' },
    acmeEmp
  );
  check('password changes', changed.status === 200);
  check('a fresh cookie is issued to the current device', Boolean(changed.cookie));

  check(
    'TOKEN REVOCATION: the pre-change cookie no longer works',
    (await get('/api/auth/me', staleCookie)).status === 401
  );
  check('the re-issued cookie still works', (await get('/api/auth/me', changed.cookie)).status === 200);
  check(
    'old password no longer signs in',
    (await post('/api/auth/login', { username: 'sana', password: 'emp12345' })).status === 401
  );
  check(
    'new password signs in',
    (await post('/api/auth/login', { username: 'sana', password: 'brandnew1' })).status === 200
  );

  // ---------- administrative reset ----------
  acmeEmp = (await post('/api/auth/login', { username: 'sana', password: 'brandnew1' })).cookie;

  const reset = await post(`/api/users/${acmeEmpId}/reset-password`, { newPassword: 'reset1234' }, acmeMgr);
  check('manager resets their own report', reset.status === 200);
  check(
    'TOKEN REVOCATION: reset signs the target out everywhere',
    (await get('/api/auth/me', acmeEmp)).status === 401
  );
  check(
    'target signs in with the reset password',
    (await post('/api/auth/login', { username: 'sana', password: 'reset1234' })).status === 200
  );
  check(
    'admin resets a manager in their org',
    (await post(`/api/users/${acmeMgrId}/reset-password`, { newPassword: 'reset5678' }, acmeAdmin)).status === 200
  );

  // ---------- logout ----------
  const freshEmp = (await post('/api/auth/login', { username: 'sana', password: 'reset1234' })).cookie;
  check('signed-in user can read /me', (await get('/api/auth/me', freshEmp)).status === 200);
  await post('/api/auth/logout', {}, freshEmp);
  check('organisation endpoint is protected', (await get('/api/organization')).status === 401);

  // ---------- misc ----------
  check('unknown API route returns 404 JSON', (await get('/api/does-not-exist', acmeAdmin)).status === 404);
  check(
    'organisation endpoint returns the caller org',
    (await get('/api/organization', acmeAdmin)).body.organization.name === 'Acme Corp'
  );
};

/* --------------------------------- Driver --------------------------------- */

(async () => {
  console.log(`\nStarting test server (data dir: ${DATA_DIR})\n`);

  const server = spawn(process.execPath, [path.join(__dirname, '..', 'index.js')], {
    env: {
      ...process.env,
      PORT: String(PORT),
      DATA_DIR,
      JWT_SECRET: 'test-secret-not-used-in-production',
      AUTH_RATE_LIMIT: '1000',
      NODE_ENV: 'test'
    },
    stdio: ['ignore', 'ignore', 'inherit']
  });

  let exitCode = 1;
  try {
    await waitForServer();
    await run();
    exitCode = failures === 0 ? 0 : 1;
    console.log(
      failures === 0
        ? `\nAll ${checks} checks passed.`
        : `\n${failures} of ${checks} checks FAILED.`
    );
  } catch (error) {
    console.error('\nTest run crashed:', error);
  } finally {
    // Wait for the server to release the database file before cleaning up.
    const stopped = new Promise((resolve) => server.once('exit', resolve));
    server.kill();
    await Promise.race([stopped, new Promise((resolve) => setTimeout(resolve, 3000))]);

    try {
      fs.rmSync(DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch (error) {
      console.warn(`(could not remove temp dir ${DATA_DIR}: ${error.code})`);
    }
    process.exit(exitCode);
  }
})();
