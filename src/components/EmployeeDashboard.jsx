import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { getCurrentUser, logout, saveSubmission, getSubmissions, ROLES } from '../utils/auth';
import AppShell from './ui/AppShell';
import FormField from './ui/FormField';
import StatCard from './ui/StatCard';
import {
  UserIcon,
  IdIcon,
  CheckIcon,
  CheckCircleIcon,
  AlertIcon,
  DocumentIcon,
  ClockIcon,
  SparkIcon
} from './ui/Icons';

const workDetailSchema = Yup.object().shape({
  employeeName: Yup.string().required('Employee name is required'),
  employeeId: Yup.string().required('Employee ID is required'),
  department: Yup.string().required('Department is required'),
  workDescription: Yup.string().required('Work description is required'),
  tasksCompleted: Yup.array().min(1, 'Select at least one completed task')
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

const TASK_OPTIONS = [
  'Project Planning',
  'Code Development',
  'Code Review',
  'Testing',
  'Documentation',
  'Client Meeting',
  'Team Collaboration',
  'Bug Fixing',
  'Deployment',
  'Research & Analysis'
];

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [mySubmissions, setMySubmissions] = useState([]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== ROLES.EMPLOYEE) {
      navigate('/login');
    } else {
      setUser(currentUser);
      setMySubmissions(getSubmissions(currentUser.role, currentUser.userId));
    }
  }, [navigate]);

  const handleLogout = () => {
    console.log('🚪 Logging out employee');
    logout();
    navigate('/login');
  };

  const handleSubmit = (values, { setSubmitting, resetForm }) => {
    console.log('📝 Submitting work details:', values);

    const submission = {
      employeeId: user.userId,
      employeeName: values.employeeName,
      employeeIdNumber: values.employeeId,
      department: values.department,
      workDescription: values.workDescription,
      tasksCompleted: values.tasksCompleted,
      additionalNotes: values.additionalNotes || ''
    };

    saveSubmission(submission);
    console.log('✅ Work details submitted successfully');
    setSubmitted(true);
    setMySubmissions(getSubmissions(user.role, user.userId));
    resetForm();
    setSubmitting(false);

    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  if (!user) {
    return null;
  }

  const totalTasks = mySubmissions.reduce(
    (sum, entry) => sum + (entry.tasksCompleted?.length || 0),
    0
  );
  const lastSubmission = mySubmissions[mySubmissions.length - 1];

  return (
    <AppShell
      user={user}
      roleLabel="Employee workspace"
      title={`Good to see you, ${user.name.split(' ')[0]}.`}
      subtitle="Log today's work so your manager has an accurate picture of progress."
      onLogout={handleLogout}
      width="max-w-6xl"
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Submissions"
          value={mySubmissions.length}
          caption="Reports you have filed"
          icon={DocumentIcon}
        />
        <StatCard
          label="Tasks logged"
          value={totalTasks}
          caption="Across all submissions"
          icon={CheckCircleIcon}
          tone="emerald"
        />
        <StatCard
          label="Last update"
          value={
            lastSubmission
              ? new Date(lastSubmission.submittedAt).toLocaleDateString(undefined, {
                  day: 'numeric',
                  month: 'short'
                })
              : '—'
          }
          caption={
            lastSubmission
              ? new Date(lastSubmission.submittedAt).toLocaleTimeString(undefined, {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : 'No submissions yet'
          }
          icon={ClockIcon}
          tone="sky"
        />
      </div>

      <section className="surface overflow-hidden">
        <header className="flex items-center gap-3.5 border-b border-ink-100 px-6 py-5 sm:px-8">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
            <SparkIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink-900">Submit work details</h2>
            <p className="text-sm text-ink-500">Fields marked with * are required.</p>
          </div>
        </header>

        <div className="px-6 py-6 sm:px-8 sm:py-8">
          {submitted && (
            <div className="alert-success mb-6 animate-fade-in" role="status">
              <CheckCircleIcon className="mt-px h-[1.15rem] w-[1.15rem] shrink-0" />
              <span>Work details submitted successfully — your manager can see them now.</span>
            </div>
          )}

          <Formik
            initialValues={{
              employeeName: '',
              employeeId: '',
              department: '',
              workDescription: '',
              tasksCompleted: [],
              additionalNotes: ''
            }}
            validationSchema={workDetailSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values }) => (
              <Form className="space-y-7">
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    name="employeeName"
                    label="Employee name"
                    icon={UserIcon}
                    placeholder="Enter your full name"
                    required
                  />
                  <FormField
                    name="employeeId"
                    label="Employee ID"
                    icon={IdIcon}
                    placeholder="e.g. EMP-1042"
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

                <div>
                  <span className="label">
                    Tasks completed<span className="ml-0.5 text-brand-500">*</span>
                    <span className="hint ml-2">
                      {values.tasksCompleted.length} selected
                    </span>
                  </span>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {TASK_OPTIONS.map((task) => {
                      const checked = values.tasksCompleted.includes(task);
                      return (
                        <label
                          key={task}
                          className={`group flex cursor-pointer select-none items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium ring-1 ring-inset transition-all duration-200 ${
                            checked
                              ? 'bg-brand-50 text-brand-800 ring-brand-300 shadow-[0_0_0_3px_rgb(99_102_241/0.08)]'
                              : 'bg-white text-ink-600 ring-ink-200 hover:bg-ink-50 hover:ring-ink-300'
                          }`}
                        >
                          <Field
                            type="checkbox"
                            name="tasksCompleted"
                            value={task}
                            className="peer sr-only"
                          />
                          <span
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-md transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 ${
                              checked
                                ? 'bg-brand-600 text-white'
                                : 'bg-white ring-1 ring-inset ring-ink-300 text-transparent group-hover:ring-ink-400'
                            }`}
                            aria-hidden="true"
                          >
                            <CheckIcon className="h-3.5 w-3.5" />
                          </span>
                          {task}
                        </label>
                      );
                    })}
                  </div>

                  <ErrorMessage name="tasksCompleted">
                    {(message) => (
                      <p className="field-error">
                        <AlertIcon className="h-3.5 w-3.5 shrink-0" />
                        {message}
                      </p>
                    )}
                  </ErrorMessage>
                </div>

                <FormField
                  name="workDescription"
                  label="Work description"
                  as="textarea"
                  rows="5"
                  placeholder="Describe your work progress, achievements, and any important details…"
                  required
                />

                <FormField
                  name="additionalNotes"
                  label="Additional notes"
                  as="textarea"
                  rows="3"
                  hint="optional"
                  placeholder="Blockers, dependencies or anything worth flagging…"
                />

                <div className="flex flex-col-reverse gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:justify-end">
                  <button type="reset" className="btn-secondary btn-lg">
                    Clear form
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary btn-lg sm:min-w-[13rem]"
                  >
                    {isSubmitting ? 'Submitting…' : 'Submit work details'}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </section>
    </AppShell>
  );
};

export default EmployeeDashboard;
