import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { login, initializeDefaultUsers, ROLES } from '../utils/auth';
import FormField from './ui/FormField';
import {
  LogoMark,
  UserIcon,
  LockIcon,
  AlertIcon,
  ShieldIcon,
  ChartIcon,
  UsersIcon,
  SparkIcon,
} from './ui/Icons';

const loginSchema = Yup.object().shape({
  username: Yup.string().required('Username is required'),
  password: Yup.string().required('Password is required'),
  role: Yup.string()
    .oneOf([ROLES.ADMIN, ROLES.MANAGER, ROLES.EMPLOYEE], 'Please select a role')
    .required('Role is required')
});

const HIGHLIGHTS = [
  {
    icon: ChartIcon,
    title: 'Progress at a glance',
    body: 'Daily submissions roll up into clean, readable reporting for every department.'
  },
  {
    icon: UsersIcon,
    title: 'Built for every role',
    body: 'Tailored workspaces for employees, managers and administrators.'
  },
  {
    icon: ShieldIcon,
    title: 'Role-based access',
    body: 'People only ever see the records their role permits.'
  }
];

const DEMO_ACCOUNTS = [
  { role: ROLES.ADMIN, label: 'Admin', username: 'admin', password: 'admin123' },
  { role: ROLES.MANAGER, label: 'Manager', username: 'manager', password: 'manager123' },
  { role: ROLES.EMPLOYEE, label: 'Employee', username: 'employee', password: 'employee123' }
];

const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    initializeDefaultUsers();
  }, []);

  const handleSubmit = (values, { setSubmitting }) => {
    console.log('🔐 Attempting login:', { username: values.username, role: values.role });
    setError('');

    const user = login(values.username, values.password, values.role);

    if (user) {
      console.log('✅ Login successful:', user);
      if (user.role === ROLES.ADMIN) {
        navigate('/admin');
      } else if (user.role === ROLES.MANAGER) {
        navigate('/manager');
      } else {
        navigate('/employee');
      }
    } else {
      console.log('❌ Login failed: Invalid credentials');
      setError('Invalid username, password, or role');
    }

    setSubmitting(false);
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* ---------- Brand panel ---------- */}
      <aside className="relative hidden overflow-hidden bg-ink-950 px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            backgroundImage:
              'radial-gradient(at 20% 15%, rgb(79 70 229 / .55) 0px, transparent 55%), radial-gradient(at 85% 25%, rgb(124 58 237 / .40) 0px, transparent 50%), radial-gradient(at 60% 95%, rgb(14 165 233 / .28) 0px, transparent 55%)'
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgb(255 255 255) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur">
            <LogoMark className="h-6 w-6" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            Work<span className="text-brand-300">Pulse</span>
          </span>
        </div>

        <div className="relative max-w-lg">
          <span className="badge inline-flex bg-white/10 text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur">
            <SparkIcon className="h-3.5 w-3.5" />
            Employee work progress platform
          </span>

          <h1 className="mt-6 text-balance font-display text-[2.6rem] font-extrabold leading-[1.1] text-white">
            Every contribution,
            <br />
            <span className="bg-gradient-to-r from-brand-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
              clearly accounted for.
            </span>
          </h1>
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-white/65">
            Capture daily work, track completion across departments and give leadership a single,
            trustworthy view of team progress.
          </p>

          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-inset ring-white/15">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-white/55">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/35">
          © {new Date().getFullYear()} WorkPulse · Internal use only
        </p>
      </aside>

      {/* ---------- Auth panel ---------- */}
      <main className="relative flex min-h-screen items-center justify-center bg-ink-50 px-4 py-12 sm:px-8">
        <div className="pointer-events-none absolute inset-0 bg-mesh-light opacity-80 lg:hidden" aria-hidden="true" />

        <div className="relative w-full max-w-[26rem] animate-fade-up">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
              <LogoMark className="h-6 w-6" />
            </span>
            <p className="mt-3 font-display text-lg font-extrabold text-ink-900">
              Work<span className="text-brand-600">Pulse</span>
            </p>
          </div>

          <div className="surface p-7 sm:p-8">
            <header className="mb-7">
              <h2 className="text-[1.6rem] font-bold text-ink-900">Welcome back</h2>
              <p className="mt-1.5 text-sm text-ink-500">
                Sign in to continue to your workspace.
              </p>
            </header>

            <Formik
              initialValues={{ username: '', password: '', role: '' }}
              validationSchema={loginSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting, setValues }) => (
                <Form className="space-y-5">
                  <FormField name="role" label="Role" as="select" required>
                    <option value="">Choose a role</option>
                    <option value={ROLES.ADMIN}>Administrator</option>
                    <option value={ROLES.MANAGER}>Manager</option>
                    <option value={ROLES.EMPLOYEE}>Employee</option>
                  </FormField>

                  <FormField
                    name="username"
                    label="Username"
                    icon={UserIcon}
                    placeholder="Enter your username"
                    autoComplete="username"
                    required
                  />

                  <FormField
                    name="password"
                    label="Password"
                    type="password"
                    icon={LockIcon}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />

                  {error && (
                    <div className="alert-error animate-fade-in" role="alert">
                      <AlertIcon className="mt-px h-[1.15rem] w-[1.15rem] shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary btn-lg w-full"
                  >
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                  </button>

                  <div className="rounded-xl bg-ink-50 p-4 ring-1 ring-inset ring-ink-900/[0.05]">
                    <p className="mb-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
                      Demo accounts — tap to fill
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {DEMO_ACCOUNTS.map((account) => (
                        <button
                          key={account.role}
                          type="button"
                          onClick={() =>
                            setValues({
                              username: account.username,
                              password: account.password,
                              role: account.role
                            })
                          }
                          className="rounded-lg bg-white px-2 py-2 text-center text-xs font-semibold text-ink-700 shadow-card ring-1 ring-inset ring-ink-200 transition-all hover:-translate-y-px hover:text-brand-700 hover:ring-brand-300"
                        >
                          {account.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </div>

          <p className="mt-6 text-center text-xs text-ink-400 lg:hidden">
            © {new Date().getFullYear()} WorkPulse · Internal use only
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
