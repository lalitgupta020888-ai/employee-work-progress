import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { login, initializeStore, homePathForRole, ROLE_LABELS } from '../utils/auth';
import AuthLayout from './ui/AuthLayout';
import FormField from './ui/FormField';
import Alert from './ui/Alert';
import { UserIcon, LockIcon, ShieldIcon, ChartIcon, BuildingIcon } from './ui/Icons';

const loginSchema = Yup.object().shape({
  username: Yup.string().required('Username is required'),
  password: Yup.string().required('Password is required')
});

const HIGHLIGHTS = [
  {
    icon: BuildingIcon,
    title: 'One workspace per company',
    body: 'Every organisation gets its own isolated set of people and reports.'
  },
  {
    icon: ChartIcon,
    title: 'Progress that rolls up',
    body: 'Employees log work, managers review their team, admins see the whole company.'
  },
  {
    icon: ShieldIcon,
    title: 'Controlled access',
    body: 'Admins provision managers, managers provision their own employees.'
  }
];

const DEMO_ACCOUNTS = [
  { label: 'Admin', username: 'admin', password: 'admin123' },
  { label: 'Manager', username: 'manager', password: 'manager123' },
  { label: 'Employee', username: 'employee', password: 'employee123' }
];

const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    initializeStore();
  }, []);

  const handleSubmit = (values, { setSubmitting }) => {
    console.log('🔐 Attempting login:', values.username);
    setError('');

    const user = login(values.username, values.password);

    if (user) {
      console.log(`✅ Signed in as ${ROLE_LABELS[user.role]} @ ${user.orgName}`);
      navigate(homePathForRole(user.role));
    } else {
      console.log('❌ Login failed: invalid credentials');
      setError('Invalid username or password');
    }

    setSubmitting(false);
  };

  return (
    <AuthLayout
      eyebrow="Multi-organisation work tracking"
      headline="Every contribution,"
      highlight="clearly accounted for."
      blurb="Capture daily work, track completion across departments and give leadership a single, trustworthy view of team progress."
      highlights={HIGHLIGHTS}
    >
      <div className="surface p-7 sm:p-8">
        <header className="mb-7">
          <h2 className="text-[1.6rem] font-bold text-ink-900">Welcome back</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            Sign in to your organisation's workspace.
          </p>
        </header>

        <Formik
          initialValues={{ username: '', password: '' }}
          validationSchema={loginSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, setValues }) => (
            <Form className="space-y-5">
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

              <Alert message={error ? { type: 'error', text: error } : null} />

              <button type="submit" disabled={isSubmitting} className="btn-primary btn-lg w-full">
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>

              <p className="text-center text-sm text-ink-500">
                New company here?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-brand-600 underline-offset-4 hover:text-brand-700 hover:underline"
                >
                  Register your organisation
                </Link>
              </p>

              <div className="rounded-xl bg-ink-50 p-4 ring-1 ring-inset ring-ink-900/[0.05]">
                <p className="mb-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  Demo workspace — tap to fill
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      key={account.username}
                      type="button"
                      onClick={() =>
                        setValues({ username: account.username, password: account.password })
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
    </AuthLayout>
  );
};

export default Login;
