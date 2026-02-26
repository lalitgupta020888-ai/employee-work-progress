import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { getCurrentUser, logout, getSubmissions, registerEmployee, ROLES } from '../utils/auth';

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
      setTimeout(() => {
        setShowRegistrationModal(false);
        setRegistrationMessage({ type: '', text: '' });
      }, 2000);
    } else {
      console.log('❌ Employee registration failed:', result.message);
      setRegistrationMessage({ type: 'error', text: result.message });
    }
    setSubmitting(false);
  };

  const filteredSubmissions = submissions.filter(submission => {
    const matchesFilter = filter === 'all' || submission.department === filter;
    const matchesSearch = searchTerm === '' || 
      submission.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.employeeIdNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.department?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const departments = [...new Set(submissions.map(s => s.department))];
  const totalSubmissions = submissions.length;

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-800">Admin Dashboard</h1>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowRegistrationModal(true)}
                className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Register Employee
              </button>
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
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">All Employee Work Submissions</h2>
          <p className="text-gray-600">Total Submissions: {totalSubmissions}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search by Name, ID, or Department
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Department
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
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

      {showRegistrationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Register New Employee</h2>
                <button
                  onClick={() => {
                    setShowRegistrationModal(false);
                    setRegistrationMessage({ type: '', text: '' });
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              {registrationMessage.text && (
                <div
                  className={`mb-4 p-3 rounded-lg text-sm ${
                    registrationMessage.type === 'success'
                      ? 'bg-green-50 border border-green-200 text-green-700'
                      : 'bg-red-50 border border-red-200 text-red-700'
                  }`}
                >
                  {registrationMessage.text}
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
                  <Form>
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                          Employee Name *
                        </label>
                        <Field
                          type="text"
                          name="name"
                          id="name"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Enter full name"
                        />
                        <ErrorMessage name="name" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700 mb-2">
                          Employee ID *
                        </label>
                        <Field
                          type="text"
                          name="employeeId"
                          id="employeeId"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Enter employee ID"
                        />
                        <ErrorMessage name="employeeId" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                          Username *
                        </label>
                        <Field
                          type="text"
                          name="username"
                          id="username"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Enter username"
                        />
                        <ErrorMessage name="username" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
                          Department *
                        </label>
                        <Field
                          as="select"
                          name="department"
                          id="department"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option value="">Select department</option>
                          <option value="Engineering">Engineering</option>
                          <option value="Design">Design</option>
                          <option value="Marketing">Marketing</option>
                          <option value="Sales">Sales</option>
                          <option value="HR">HR</option>
                          <option value="Finance">Finance</option>
                          <option value="Operations">Operations</option>
                        </Field>
                        <ErrorMessage name="department" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                          Password *
                        </label>
                        <Field
                          type="password"
                          name="password"
                          id="password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Enter password (min 6 characters)"
                        />
                        <ErrorMessage name="password" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                          Confirm Password *
                        </label>
                        <Field
                          type="password"
                          name="confirmPassword"
                          id="confirmPassword"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Confirm password"
                        />
                        <ErrorMessage name="confirmPassword" component="div" className="text-red-500 text-sm mt-1" />
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowRegistrationModal(false);
                          setRegistrationMessage({ type: '', text: '' });
                        }}
                        className="flex-1 px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isSubmitting ? 'Registering...' : 'Register Employee'}
                      </button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

