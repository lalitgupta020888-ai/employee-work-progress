import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logout, getSubmissions, ROLES } from '../utils/auth';
import AppShell from './ui/AppShell';
import StatCard from './ui/StatCard';
import SubmissionCard from './ui/SubmissionCard';
import EmptyState from './ui/EmptyState';
import { DocumentIcon, BuildingIcon, UsersIcon, FilterIcon, InboxIcon } from './ui/Icons';

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== ROLES.MANAGER) {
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
    console.log('🚪 Logging out manager');
    logout();
    navigate('/login');
  };

  const filteredSubmissions =
    filter === 'all' ? submissions : submissions.filter((s) => s.department === filter);

  const departments = [...new Set(submissions.map((s) => s.department))];
  const contributors = new Set(submissions.map((s) => s.employeeIdNumber)).size;

  if (!user) {
    return null;
  }

  return (
    <AppShell
      user={user}
      roleLabel="Manager workspace"
      title="Team submissions"
      subtitle="Review the work your team has logged, filtered by department."
      onLogout={handleLogout}
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total submissions"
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
          caption="Represented in submissions"
          icon={BuildingIcon}
          tone="sky"
        />
      </div>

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

      {filteredSubmissions.length === 0 ? (
        <EmptyState
          icon={InboxIcon}
          title="No submissions to review"
          description={
            filter === 'all'
              ? 'Once your team logs their work, their reports will appear here.'
              : `No submissions from ${filter} yet. Try a different department.`
          }
          action={
            filter !== 'all' ? (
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
    </AppShell>
  );
};

export default ManagerDashboard;
