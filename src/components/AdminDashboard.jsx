import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  getCurrentUser,
  logout,
  getSubmissions,
  registerEmployee,
  ROLES
} from '../utils/auth';
import AppShell from './ui/AppShell';
import StatCard from './ui/StatCard';
import SubmissionCard from './ui/SubmissionCard';
import EmptyState from './ui/EmptyState';
import Modal from './ui/Modal';
import FormField from './ui/FormField';
import {
  PlusIcon,
  SearchIcon,
  DocumentIcon,
  UsersIcon,
  BuildingIcon,
  CheckCircleIcon,
  AlertIcon,
  InboxIcon,
  UserIcon,
  IdIcon,
  LockIcon
} from './ui/Icons';

const employeeRegistrationSchema = Yup.object().shape({
  name: Yup.string().required('Employee name is required'),
  employeeId: Yup.string().required('Employee ID is required'),
  username: Yup.string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters'),
  password: Yup.string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: Yup.string()
    .required('Please confirm password')
    .oneOf([Yup.ref('password')], 'Passwords must match'),
  department: Yup.string().required('Department is required')
});

const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations'
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [registrationMessage, setRegistrationMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== ROLES.ADMIN) {
      navigate('/login');
    } else {
      setUser(currentUser);
      loadSubmissions();
    }
  }, [navigate]);

  const loadSubmissions = () => {
    const currentUser = getCurrentUser();
    const allSubmissions = getSubmissions(currentUser.role, currentUser.userId);
    setSubmissions(allSubmissions);
  };

  const handleLogout = () => {
    console.log('🚪 Logging out admin');
    logout();
    navigate('/login');
  };

  const closeRegistrationModal = () => {
    setShowRegistrationModal(false);
    setRegistrationMessage({ type: '', text: '' });
  };

  const handleRegisterEmployee = (values, { setSubmitting, resetForm }) => {
    console.log('👤 Registering new employee:', values);
    setRegistrationMessage({ type: '', text: '' });

    const result = registerEmployee({
      name: values.name,
      employeeId: values.employeeId,
      username: values.username,
      password: values.password,
      department: values.department
    });

    if (result.success) {
      console.log('✅ Employee registered successfully');
      setRegistrationMessage({ type: 'success', text: result.message });
      resetForm();
      setTimeout(closeRegistrationModal, 2000);
    } else {
      console.log('❌ Employee registration failed:', result.message);
      setRegistrationMessage({ type: 'error', text: result.message });
    }
    setSubmitting(false);
  };

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesFilter = filter === 'all' || submission.department === filter;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      searchTerm === '' ||
      submission.employeeName?.toLowerCase().includes(term) ||
      submission.employeeIdNumber?.toLowerCase().includes(term) ||
      submission.department?.toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  });

  const departments = [...new Set(submissions.map((s) => s.department))];
  const contributors = new Set(submissions.map((s) => s.employeeIdNumber)).size;
  const tasksLogged = submissions.reduce(
    (sum, entry) => sum + (entry.tasksCompleted?.length || 0),
    0
  );
  const isFiltering = searchTerm !== '' || filter !== 'all';

  if (!user) {
    return null;
  }

  return (
    <AppShell
      user={user}
      roleLabel="Administrator"
      title="Organisation overview"
      subtitle="Every work submission across the company, with employee onboarding in one place."
      onLogout={handleLogout}
      actions={
        <button onClick={() => setShowRegistrationModal(true)} className="btn-primary">
          <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
          <span className="hidden sm:inline">Register employee</span>
          <span className="sm:hidden">Add</span>
        </button>
      }
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Submissions"
          value={submissions.length}
          caption="All reports received"
          icon={DocumentIcon}
        />
        <StatCard
          label="Contributors"
          value={contributors}
          caption="Unique employees reporting"
          icon={UsersIcon}
          tone="emerald"
        />
        <StatCard
          label="Departments"
          value={departments.length}
          caption="Active in submissions"
          icon={BuildingIcon}
          tone="sky"
        />
        <StatCard
          label="Tasks logged"
          value={tasksLogged}
          caption="Completed items reported"
          icon={CheckCircleIcon}
          tone="amber"
        />
      </div>

      <div className="surface mb-6 p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
          <div>
            <label htmlFor="submission-search" className="label">
              Search
              <span className="hint ml-2">name, ID or department</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 grid w-10 place-items-center text-ink-400">
                <SearchIcon className="h-[1.15rem] w-[1.15rem]" />
              </span>
              <input
                id="submission-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search submissions…"
                className="input pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="department-filter" className="label">
              Department
            </label>
            <select
              id="department-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="select"
            >
              <option value="all">All departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isFiltering && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-4">
            <p className="text-sm text-ink-500">
              <span className="font-semibold text-ink-900">{filteredSubmissions.length}</span> of{' '}
              {submissions.length} submissions match your filters
            </p>
            <button
              className="btn-ghost !px-2.5 !py-1 text-xs"
              onClick={() => {
                setSearchTerm('');
                setFilter('all');
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {filteredSubmissions.length === 0 ? (
        <EmptyState
          icon={InboxIcon}
          title={isFiltering ? 'No matching submissions' : 'No submissions yet'}
          description={
            isFiltering
              ? 'Try a different search term or department filter.'
              : 'As soon as employees start logging their work, their reports will show up here.'
          }
          action={
            isFiltering ? (
              <button
                className="btn-secondary"
                onClick={() => {
                  setSearchTerm('');
                  setFilter('all');
                }}
              >
                Clear filters
              </button>
            ) : (
              <button className="btn-primary" onClick={() => setShowRegistrationModal(true)}>
                <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
                Register an employee
              </button>
            )
          }
        />
      ) : (
        <div className="stagger grid grid-cols-1 gap-4">
          {filteredSubmissions.map((submission) => (
            <SubmissionCard key={submission.id} submission={submission} />
          ))}
        </div>
      )}

      <Modal
        open={showRegistrationModal}
        onClose={closeRegistrationModal}
        title="Register new employee"
        description="Create login credentials and assign a department."
        icon={UsersIcon}
      >
        {registrationMessage.text && (
          <div
            className={`${
              registrationMessage.type === 'success' ? 'alert-success' : 'alert-error'
            } mb-5 animate-fade-in`}
            role="alert"
          >
            {registrationMessage.type === 'success' ? (
              <CheckCircleIcon className="mt-px h-[1.15rem] w-[1.15rem] shrink-0" />
            ) : (
              <AlertIcon className="mt-px h-[1.15rem] w-[1.15rem] shrink-0" />
            )}
            <span>{registrationMessage.text}</span>
          </div>
        )}

        <Formik
          initialValues={{
            name: '',
            employeeId: '',
            username: '',
            password: '',
            confirmPassword: '',
            department: ''
          }}
          validationSchema={employeeRegistrationSchema}
          onSubmit={handleRegisterEmployee}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-5">
              <FormField
                name="name"
                label="Employee name"
                icon={UserIcon}
                placeholder="Enter full name"
                required
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  name="employeeId"
                  label="Employee ID"
                  icon={IdIcon}
                  placeholder="e.g. EMP-1042"
                  required
                />
                <FormField
                  name="username"
                  label="Username"
                  icon={UserIcon}
                  placeholder="Login username"
                  autoComplete="off"
                  required
                />
              </div>

              <FormField name="department" label="Department" as="select" required>
                <option value="">Select department</option>
                {DEPARTMENTS.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </FormField>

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

              <div className="flex gap-3 border-t border-ink-100 pt-5">
                <button
                  type="button"
                  onClick={closeRegistrationModal}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
                  {isSubmitting ? 'Registering…' : 'Register employee'}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </AppShell>
  );
};

export default AdminDashboard;
