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
  SearchIcon,
  DocumentIcon,
  UsersIcon,
  BuildingIcon,
  CheckCircleIcon,
  InboxIcon,
  UserPlusIcon,
  ChartIcon,
  GlobeIcon,
  PinIcon,
  BriefcaseIcon
} from './ui/Icons';

const TABS = {
  PROGRESS: 'progress',
  PEOPLE: 'people',
  COMPANY: 'company'
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, organization, signOut } = useAuth();

  const [tab, setTab] = useState(TABS.PROGRESS);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateManager, setShowCreateManager] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);

  const loader = useCallback(async () => {
    const [submissionsResult, usersResult] = await Promise.all([
      api.listSubmissions(),
      api.listUsers()
    ]);
    return { submissions: submissionsResult.submissions, users: usersResult.users };
  }, []);

  const { data, loading, error, reload } = useAsyncData(loader);

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const submissions = data?.submissions ?? [];
  const managers = (data?.users ?? []).filter((u) => u.role === ROLES.MANAGER);
  const employees = (data?.users ?? []).filter((u) => u.role === ROLES.EMPLOYEE);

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
  const tasksLogged = submissions.reduce(
    (sum, entry) => sum + (entry.tasksCompleted?.length || 0),
    0
  );
  const isFiltering = searchTerm !== '' || filter !== 'all';
  const managerNameById = Object.fromEntries(managers.map((m) => [m.id, m.name]));

  const clearFilters = () => {
    setSearchTerm('');
    setFilter('all');
  };

  return (
    <AppShell
      user={user}
      roleLabel="Administrator"
      title={`${user.orgName} overview`}
      subtitle="Every submission across the company, plus the managers who run each team."
      onLogout={handleLogout}
      onChangePassword={() => setShowChangePassword(true)}
      actions={
        <button onClick={() => setShowCreateManager(true)} className="btn-primary">
          <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
          <span className="hidden sm:inline">Add manager</span>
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
              id: TABS.PEOPLE,
              label: 'People',
              icon: UsersIcon,
              count: loading ? undefined : managers.length + employees.length
            },
            { id: TABS.COMPANY, label: 'Company', icon: BuildingIcon }
          ]}
        />
      }
    >
      {error && tab !== TABS.COMPANY ? (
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
                  caption="Across the organisation"
                  icon={DocumentIcon}
                />
                <StatCard
                  label="Managers"
                  value={loading ? '—' : managers.length}
                  caption="Running teams"
                  icon={BriefcaseIcon}
                  tone="emerald"
                />
                <StatCard
                  label="Employees"
                  value={loading ? '—' : employees.length}
                  caption="Provisioned by managers"
                  icon={UsersIcon}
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
                      <span className="font-semibold text-ink-900">
                        {filteredSubmissions.length}
                      </span>{' '}
                      of {submissions.length} submissions match your filters
                    </p>
                    <button className="btn-ghost !px-2.5 !py-1 text-xs" onClick={clearFilters}>
                      Clear filters
                    </button>
                  </div>
                )}
              </div>

              {loading ? (
                <SkeletonList />
              ) : filteredSubmissions.length === 0 ? (
                <EmptyState
                  icon={InboxIcon}
                  title={isFiltering ? 'No matching submissions' : 'No submissions yet'}
                  description={
                    isFiltering
                      ? 'Try a different search term or department filter.'
                      : 'Add a manager, let them onboard their team, and their work reports will appear here.'
                  }
                  action={
                    isFiltering ? (
                      <button className="btn-secondary" onClick={clearFilters}>
                        Clear filters
                      </button>
                    ) : (
                      <button className="btn-primary" onClick={() => setShowCreateManager(true)}>
                        <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
                        Add your first manager
                      </button>
                    )
                  }
                />
              ) : (
                <div className="stagger grid grid-cols-1 gap-4">
                  {filteredSubmissions.map((submission) => (
                    <SubmissionCard
                      key={submission.id}
                      submission={submission}
                      reportsTo={managerNameById[submission.managerId]}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ---------------- People ---------------- */}
          {tab === TABS.PEOPLE && (
            <div className="space-y-8">
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-ink-900">Managers</h2>
                    <p className="text-sm text-ink-500">
                      You create managers; each manager onboards their own employees.
                    </p>
                  </div>
                  <button onClick={() => setShowCreateManager(true)} className="btn-secondary">
                    <UserPlusIcon className="h-[1.15rem] w-[1.15rem]" />
                    Add manager
                  </button>
                </div>

                {loading ? (
                  <SkeletonList count={2} />
                ) : managers.length === 0 ? (
                  <EmptyState
                    icon={BriefcaseIcon}
                    title="No managers yet"
                    description="Managers are the people who onboard and review employees. Add your first one to get started."
                    action={
                      <button className="btn-primary" onClick={() => setShowCreateManager(true)}>
                        <PlusIcon className="h-[1.15rem] w-[1.15rem]" />
                        Add manager
                      </button>
                    }
                  />
                ) : (
                  <div className="stagger grid gap-3">
                    {managers.map((manager) => (
                      <PersonCard
                        key={manager.id}
                        person={manager}
                        meta={{
                          value: employees.filter((e) => e.managerId === manager.id).length,
                          label: 'Reports'
                        }}
                        onResetPassword={setResetTarget}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-ink-900">Employees</h2>
                  <p className="text-sm text-ink-500">
                    Everyone onboarded by your managers, across all departments.
                  </p>
                </div>

                {loading ? (
                  <SkeletonList count={2} />
                ) : employees.length === 0 ? (
                  <EmptyState
                    icon={UsersIcon}
                    title="No employees yet"
                    description="Once your managers onboard their team members, they'll be listed here."
                  />
                ) : (
                  <div className="stagger grid gap-3">
                    {employees.map((employee) => (
                      <PersonCard
                        key={employee.id}
                        person={employee}
                        meta={{
                          value: submissions.filter((s) => s.employeeId === employee.id).length,
                          label: 'Reports filed'
                        }}
                        onResetPassword={setResetTarget}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ---------------- Company ---------------- */}
          {tab === TABS.COMPANY && (
            <div className="surface max-w-2xl overflow-hidden">
              <header className="flex items-center gap-3.5 border-b border-ink-100 px-6 py-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-gradient text-white shadow-glow">
                  <BuildingIcon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-ink-900">{organization?.name}</h2>
                  <p className="text-sm text-ink-500">
                    Registered{' '}
                    {organization?.createdAt
                      ? new Date(organization.createdAt).toLocaleDateString()
                      : 'recently'}
                  </p>
                </div>
              </header>

              <dl className="divide-y divide-ink-100">
                {[
                  { label: 'Industry', value: organization?.industry, icon: BriefcaseIcon },
                  { label: 'Company size', value: organization?.size, icon: UsersIcon },
                  { label: 'Website', value: organization?.website || '—', icon: GlobeIcon },
                  { label: 'Location', value: organization?.location || '—', icon: PinIcon }
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-4 px-6 py-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink-100 text-ink-500">
                      <Icon className="h-[1.15rem] w-[1.15rem]" />
                    </span>
                    <dt className="w-36 shrink-0 text-sm font-medium text-ink-500">{label}</dt>
                    <dd className="min-w-0 flex-1 truncate text-sm font-semibold text-ink-900">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="border-t border-ink-100 bg-ink-50/60 px-6 py-4">
                <p className="text-xs leading-relaxed text-ink-500">
                  Your organisation's data is isolated on the server — managers and employees
                  created here can only ever read records belonging to {organization?.name}.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      <CreateUserDialog
        open={showCreateManager}
        onClose={() => setShowCreateManager(false)}
        role={ROLES.MANAGER}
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

export default AdminDashboard;
