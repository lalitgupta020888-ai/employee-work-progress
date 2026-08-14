import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  registerOrganization,
  login,
  initializeStore,
  homePathForRole,
  INDUSTRIES,
  COMPANY_SIZES
} from '../utils/auth';
import AuthLayout from './ui/AuthLayout';
import FormField from './ui/FormField';
import Alert from './ui/Alert';
import {
  BuildingIcon,
  GlobeIcon,
  PinIcon,
  UserIcon,
  MailIcon,
  LockIcon,
  UsersIcon,
  ShieldIcon,
  TrendIcon,
  ArrowLeftIcon
} from './ui/Icons';

const registrationSchema = Yup.object().shape({
  organizationName: Yup.string()
    .required('Organisation name is required')
    .min(2, 'Organisation name is too short'),
  industry: Yup.string().required('Select an industry'),
  size: Yup.string().required('Select a company size'),
  website: Yup.string(),
  location: Yup.string(),
  adminName: Yup.string().required('Your full name is required'),
  email: Yup.string().email('Enter a valid email address').required('Work email is required'),
  username: Yup.string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters'),
  password: Yup.string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: Yup.string()
    .required('Please confirm your password')
    .oneOf([Yup.ref('password')], 'Passwords must match')
});

const HIGHLIGHTS = [
  {
    icon: BuildingIcon,
    title: 'Your own workspace',
    body: 'Registering creates an isolated organisation — no data is shared with other companies.'
  },
  {
    icon: UsersIcon,
    title: 'You provision the chain',
    body: 'As admin you create managers; each manager then creates their own employees.'
  },
  {
    icon: TrendIcon,
    title: 'Visibility from day one',
    body: 'Managers review their team, and you see progress across every department.'
  }
];

const SectionHeading = ({ icon: Icon, title, description, step }) => (
  <div className="flex items-start gap-3.5">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
      <Icon className="h-5 w-5" />
    </span>
    <div>
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
        Step {step}
      </p>
      <h3 className="text-base font-bold text-ink-900">{title}</h3>
      <p className="mt-0.5 text-sm text-ink-500">{description}</p>
    </div>
  </div>
);

const Register = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    initializeStore();
  }, []);

  const handleSubmit = (values, { setSubmitting }) => {
    console.log('🏢 Registering organisation:', values.organizationName);
    setMessage({ type: '', text: '' });

    const result = registerOrganization(values);

    if (!result.success) {
      console.log('❌ Registration failed:', result.message);
      setMessage({ type: 'error', text: result.message });
      setSubmitting(false);
      return;
    }

    setMessage({
      type: 'success',
      text: 'Organisation registered — signing you in…'
    });

    // Sign the new administrator straight into their workspace.
    const user = login(values.username, values.password);
    setSubmitting(false);

    setTimeout(() => {
      navigate(user ? homePathForRole(user.role) : '/login');
    }, 1200);
  };

  return (
    <AuthLayout
      wide
      eyebrow="Set up your company"
      headline="Bring your whole"
      highlight="organisation on board."
      blurb="Register once as an administrator. You'll get a private workspace where you add managers, and they add their own team members."
      highlights={HIGHLIGHTS}
    >
      <div className="surface p-7 sm:p-8">
        <header className="mb-7">
          <Link
            to="/login"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-brand-600"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to sign in
          </Link>
          <h2 className="text-[1.6rem] font-bold text-ink-900">Register your organisation</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            Takes a minute — you'll be signed in as the administrator.
          </p>
        </header>

        <Alert message={message} className="mb-6" />

        <Formik
          initialValues={{
            organizationName: '',
            industry: '',
            size: '',
            website: '',
            location: '',
            adminName: '',
            email: '',
            username: '',
            password: '',
            confirmPassword: ''
          }}
          validationSchema={registrationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-8">
              {/* ---- Company details ---- */}
              <section className="space-y-5">
                <SectionHeading
                  step="1"
                  icon={BuildingIcon}
                  title="Company details"
                  description="How your organisation appears across the workspace."
                />

                <FormField
                  name="organizationName"
                  label="Organisation name"
                  icon={BuildingIcon}
                  placeholder="e.g. Northwind Labs Pvt. Ltd."
                  required
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField name="industry" label="Industry" as="select" required>
                    <option value="">Select industry</option>
                    {INDUSTRIES.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </FormField>

                  <FormField name="size" label="Company size" as="select" required>
                    <option value="">Select size</option>
                    {COMPANY_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </FormField>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    name="website"
                    label="Website"
                    hint="optional"
                    icon={GlobeIcon}
                    placeholder="company.com"
                  />
                  <FormField
                    name="location"
                    label="Location"
                    hint="optional"
                    icon={PinIcon}
                    placeholder="City, Country"
                  />
                </div>
              </section>

              {/* ---- Administrator account ---- */}
              <section className="space-y-5 border-t border-ink-100 pt-8">
                <SectionHeading
                  step="2"
                  icon={ShieldIcon}
                  title="Administrator account"
                  description="Your personal sign-in. You can change this password later."
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    name="adminName"
                    label="Full name"
                    icon={UserIcon}
                    placeholder="Your full name"
                    required
                  />
                  <FormField
                    name="email"
                    label="Work email"
                    type="email"
                    icon={MailIcon}
                    placeholder="you@company.com"
                    required
                  />
                </div>

                <FormField
                  name="username"
                  label="Username"
                  icon={UserIcon}
                  placeholder="Choose a username to sign in with"
                  autoComplete="username"
                  required
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    name="password"
                    label="Password"
                    type="password"
                    icon={LockIcon}
                    placeholder="Min. 6 characters"
                    autoComplete="new-password"
                    required
                  />
                  <FormField
                    name="confirmPassword"
                    label="Confirm password"
                    type="password"
                    icon={LockIcon}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    required
                  />
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:justify-end">
                <Link to="/login" className="btn-secondary btn-lg justify-center">
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary btn-lg sm:min-w-[15rem]"
                >
                  {isSubmitting ? 'Creating workspace…' : 'Create organisation'}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </AuthLayout>
  );
};

export default Register;
