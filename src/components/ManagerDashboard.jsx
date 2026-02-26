import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logout, getSubmissions, ROLES } from '../utils/auth';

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

  const filteredSubmissions = filter === 'all' 
    ? submissions 
    : submissions.filter(s => s.department === filter);

  const departments = [...new Set(submissions.map(s => s.department))];

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-800">Manager Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user.name}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Employee Work Submissions</h2>
          
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-700">Filter by Department:</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredSubmissions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500 text-lg">No work submissions found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredSubmissions.map((submission) => (
              <div key={submission.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-1">{submission.employeeName}</h3>
                    <p className="text-sm text-gray-600">ID: {submission.employeeIdNumber}</p>
                    <p className="text-sm text-gray-600">Department: {submission.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      Submitted: {new Date(submission.submittedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Tasks Completed:</h4>
                  <div className="flex flex-wrap gap-2">
                    {submission.tasksCompleted?.map((task, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded-full"
                      >
                        {task}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Work Description:</h4>
                  <p className="text-gray-600 whitespace-pre-wrap">{submission.workDescription}</p>
                </div>

                {submission.additionalNotes && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Additional Notes:</h4>
                    <p className="text-gray-600 whitespace-pre-wrap">{submission.additionalNotes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;

