import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import {
  getCurrentUser,
  logout,
  saveSubmission,
  getSubmissions,
  getUserById,
  DEPARTMENTS,
  ROLES
} from '../utils/auth';
import AppShell from './ui/AppShell';
import Tabs from './ui/Tabs';
import FormField from './ui/FormField';
import StatCard from './ui/StatCard';
import SubmissionCard from './ui/SubmissionCard';
import EmptyState from './ui/EmptyState';
import ChangePasswordDialog from './ChangePasswordDialog';
import { initialsOf } from './ui/AppShell';
import {
  CheckIcon,
  CheckCircleIcon,
  AlertIcon,
  DocumentIcon,
  ClockIcon,
  SparkIcon,
  IdIcon,
  BriefcaseIcon,
  InboxIcon,
  ChartIcon
} from './ui/Icons';

const workDetailSchema = Yup.object().shape({
  department: Yup.string().required('Department is required'),
  workDescription: Yup.string().required('Work description is required'),
  tasksCompleted: Yup.array().min(1, 'Select at least one completed task')
});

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

const TABS = {
  SUBMIT: 'submit',
  HISTORY: 'history'
};

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [manager, setManager] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [tab, setTab] = useState(TABS.SUBMIT);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const loadData = useCallback((currentUser) => {
    setMySubmissions(getSubmissions(currentUser));
  }, []);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== ROLES.EMPLOYEE) {
      navigate('/login');
    } else {
      setUser(currentUser);
      setManager(currentUser.managerId ? getUserById(currentUser.managerId) : null);
      loadData(currentUser);
    }
  }, [navigate, loadData]);

  const handleLogout = () => {
    console.log('🚪 Logging out employee');
    logout();
    navigate('/login');
  };

  const handleSubmit = (values, { setSubmitting, resetForm }) => {
    console.log('📝 Submitting work details:', values);

    saveSubmission(user, {
      employeeName: user.name,
      employeeIdNumber: user.employeeId,
      department: values.department,
      workDescription: values.workDescription,
      tasksCompleted: values.tasksCompleted,
      additionalNotes: values.additionalNotes
    });

    console.log('✅ Work details submitted successfully');
    setSubmitted(true);
    loadData(user);
    resetForm({ values: { ...values, tasksCompleted: [], workDescription: '', additionalNotes: '' } });
    setSubmitting(false);

    setTimeout(() => setSubmitted(false), 5000);
  };

  if (!user) return null;

  const totalTasks = mySubmissions.reduce(
    (sum, entry) => sum + (entry.tasksCompleted?.length || 0),
    0
  );
  const lastSubmission = mySubmissions[0];

  return (
    <AppShell
      user={user}
      roleLabel="Employee"
      title={`Good to see you, ${user.name.split(' ')[0]}.`}
      subtitle={
        manager
          ? `Log today's work — ${manager.name} and your administrator can review it.`
          : "Log today's work so your manager has an accurate picture of progress."
      }
      onLogout={handleLogout}
      onChangePassword={() => setShowChangePassword(true)}
      width="max-w-5xl"
      toolbar={
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: TABS.SUBMIT, label: 'Submit work', icon: SparkIcon },
            {
              id: TABS.HISTORY,
              label: 'My submissions',
              icon: ChartIcon,
              count: mySubmissions.length
            }
          ]}
        />
      }
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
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

      {/* ---------------- Submit ---------------- */}
      {tab === TABS.SUBMIT && (
        <section className="surface overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700">
                {initialsOf(user.name)}
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink-900">{user.name}</h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1.5">
                    <IdIcon className="h-3.5 w-3.5 text-ink-400" />
                    {user.employeeId || '—'}
                  </span>
                  {manager && (
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseIcon className="h-3.5 w-3.5 text-ink-400" />
                      Reports to {manager.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <p className="text-xs text-ink-400">
              Your name and ID are taken from your account — no need to retype them.
            </p>
          </header>

          <div className="px-6 py-6 sm:px-8 sm:py-8">
            {submitted && (
              <div className="alert-success mb-6 animate-fade-in" role="status">
                <CheckCircleIcon className="mt-px h-[1.15rem] w-[1.15rem] shrink-0" />
                <span>
                  Work details submitted successfully — {manager ? manager.name : 'your manager'} and
                  your administrator can see them now.
                </span>
              </div>
            )}

            <Formik
              initialValues={{
                department: user.department || '',
                workDescription: '',
                tasksCompleted: [],
                additionalNotes: ''
              }}
              validationSchema={workDetailSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting, values }) => (
                <Form className="space-y-7">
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
                      <span className="hint ml-2">{values.tasksCompleted.length} selected</span>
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
                                  : 'bg-white text-transparent ring-1 ring-inset ring-ink-300 group-hover:ring-ink-400'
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
      )}

      {/* ---------------- History ---------------- */}
      {tab === TABS.HISTORY &&
        (mySubmissions.length === 0 ? (
          <EmptyState
            icon={InboxIcon}
            title="No submissions yet"
            description="Once you log your first day of work, it will show up here for you and your manager."
            action={
              <button className="btn-primary" onClick={() => setTab(TABS.SUBMIT)}>
                Submit work details
              </button>
            }
          />
        ) : (
          <div className="stagger grid grid-cols-1 gap-4">
            {mySubmissions.map((submission) => (
              <SubmissionCard key={submission.id} submission={submission} />
            ))}
          </div>
        ))}

      <ChangePasswordDialog
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        user={user}
      />
    </AppShell>
  );
};

export default EmployeeDashboard;
