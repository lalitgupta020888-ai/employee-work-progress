import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../utils/api';
import { ROLES } from '../utils/constants';
import AppShell from './ui/AppShell';
import Tabs from './ui/Tabs';
import StatCard from './ui/StatCard';
import SubmissionCard from './ui/SubmissionCard';
import PersonCard from './ui/PersonCard';
import EmptyState from './ui/EmptyState';
import { SkeletonList, ErrorState } from './ui/Loading';
import CreateUserDialog from './CreateUserDialog';
import ChangePasswordDialog from './ChangePasswordDialog';
import ResetPasswordDialog from './ResetPasswordDialog';
import {
  PlusIcon,
  FilterIcon,
  DocumentIcon,
  UsersIcon,
  CheckCircleIcon,
  InboxIcon,
  UserPlusIcon,
  ChartIcon
} from './ui/Icons';

const TABS = {
  PROGRESS: 'progress',
  TEAM: 'team'
};

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [tab, setTab] = useState(TABS.PROGRESS);
  const [filter, setFilter] = useState('all');
  const [showCreateEmployee, setShowCreateEmployee] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);

  const loader = useCallback(async () => {
    const [submissionsResult, usersResult] = await Promise.all([
      api.listSubmissions(),
      api.listUsers()
    ]);
    // The API already scopes this list to the manager's own direct reports.
    return { submissions: submissionsResult.submissions, team: usersResult.users };
  }, []);

  const { data, loading, error, reload } = useAsyncData(loader);

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const submissions = data?.submissions ?? [];
  const team = data?.team ?? [];

  const filteredSubmissions =
    filter === 'all' ? submissions : submissions.filter((s) => s.department === filter);

  const departments = [...new Set(submissions.map((s) => s.department))];
  const tasksLogged = submissions.reduce(
    (sum, entry) => sum + (entry.tasksCompleted?.length || 0),
    0
  );
  const activeReporters = new Set(submissions.map((s) => s.employeeId)).size;

  return (
    <AppShell
      user={user}
      roleLabel="Manager"
      title="Your team's progress"
      subtitle={
        loading
          ? 'Loading your team…'
          : `Work logged by the ${team.length} ${
              team.length === 1 ? 'person' : 'people'
            } reporting to you at ${user.orgName}.`
      }
      onLogout={handleLogout}
      onChangePassword={() => setShowChangePassword(true)}
      actions={
        <button onClick={() => setShowCreateEmployee(true)} className="btn-primary">
          <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
          <span className="hidden sm:inline">Add employee</span>
          <span className="sm:hidden">Add</span>
        </button>
      }
      toolbar={
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            {
              id: TABS.PROGRESS,
              label: 'Progress',
              icon: ChartIcon,
              count: loading ? undefined : submissions.length
            },
            {
              id: TABS.TEAM,
              label: 'My team',
              icon: UsersIcon,
              count: loading ? undefined : team.length
            }
          ]}
        />
      }
    >
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          {/* ---------------- Progress ---------------- */}
          {tab === TABS.PROGRESS && (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Submissions"
                  value={loading ? '—' : submissions.length}
                  caption="From your team"
                  icon={DocumentIcon}
                />
                <StatCard
                  label="Team size"
                  value={loading ? '—' : team.length}
                  caption="Employees reporting to you"
                  icon={UsersIcon}
                  tone="emerald"
                />
                <StatCard
                  label="Active reporters"
                  value={loading ? '—' : activeReporters}
                  caption="Have logged work at least once"
                  icon={ChartIcon}
                  tone="sky"
                />
                <StatCard
                  label="Tasks logged"
                  value={loading ? '—' : tasksLogged}
                  caption="Completed items reported"
                  icon={CheckCircleIcon}
                  tone="amber"
                />
              </div>

              {submissions.length > 0 && (
                <div className="surface mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5 text-sm">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-100 text-ink-500">
                      <FilterIcon className="h-[1.15rem] w-[1.15rem]" />
                    </span>
                    <div>
                      <p className="font-semibold text-ink-900">
                        Showing {filteredSubmissions.length} of {submissions.length}
                      </p>
                      <p className="text-xs text-ink-500">
                        {filter === 'all' ? 'All departments' : filter}
                      </p>
                    </div>
                  </div>

                  <div className="sm:w-64">
                    <label htmlFor="department-filter" className="sr-only">
                      Filter by department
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
              )}

              {loading ? (
                <SkeletonList />
              ) : filteredSubmissions.length === 0 ? (
                <EmptyState
                  icon={InboxIcon}
                  title={team.length === 0 ? 'Your team is empty' : 'No submissions to review'}
                  description={
                    team.length === 0
                      ? 'Add your first employee — they can sign in straight away and start logging work.'
                      : filter === 'all'
                        ? 'Once your team logs their work, their reports will appear here.'
                        : `No submissions from ${filter} yet. Try a different department.`
                  }
                  action={
                    team.length === 0 ? (
                      <button className="btn-primary" onClick={() => setShowCreateEmployee(true)}>
                        <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
                        Add employee
                      </button>
                    ) : filter !== 'all' ? (
                      <button className="btn-secondary" onClick={() => setFilter('all')}>
                        Show all departments
                      </button>
                    ) : null
                  }
                />
              ) : (
                <div className="stagger grid grid-cols-1 gap-4">
                  {filteredSubmissions.map((submission) => (
                    <SubmissionCard key={submission.id} submission={submission} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ---------------- Team ---------------- */}
          {tab === TABS.TEAM && (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink-900">Employees you manage</h2>
                  <p className="text-sm text-ink-500">
                    You create their sign-in credentials and can reset a password any time.
                  </p>
                </div>
                <button onClick={() => setShowCreateEmployee(true)} className="btn-secondary">
                  <UserPlusIcon className="h-[1.15rem] w-[1.15rem]" />
                  Add employee
                </button>
              </div>

              {loading ? (
                <SkeletonList count={2} />
              ) : team.length === 0 ? (
                <EmptyState
                  icon={UsersIcon}
                  title="No employees yet"
                  description="Create an account for each team member. They'll sign in with the credentials you set and log their daily work."
                  action={
                    <button className="btn-primary" onClick={() => setShowCreateEmployee(true)}>
                      <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
                      Add your first employee
                    </button>
                  }
                />
              ) : (
                <div className="stagger grid gap-3">
                  {team.map((member) => (
                    <PersonCard
                      key={member.id}
                      person={member}
                      meta={{
                        value: submissions.filter((s) => s.employeeId === member.id).length,
                        label: 'Reports filed'
                      }}
                      onResetPassword={setResetTarget}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      <CreateUserDialog
        open={showCreateEmployee}
        onClose={() => setShowCreateEmployee(false)}
        role={ROLES.EMPLOYEE}
        onCreated={reload}
      />

      <ChangePasswordDialog
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />

      <ResetPasswordDialog
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        target={resetTarget}
      />
    </AppShell>
  );
};

export default ManagerDashboard;
