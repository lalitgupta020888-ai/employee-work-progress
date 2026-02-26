import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { getCurrentUser, logout, saveSubmission, ROLES } from '../utils/auth';

const workDetailSchema = Yup.object().shape({
  employeeName: Yup.string().required('Employee name is required'),
  employeeId: Yup.string().required('Employee ID is required'),
  department: Yup.string().required('Department is required'),
  workDescription: Yup.string().required('Work description is required'),
  tasksCompleted: Yup.array().min(1, 'Select at least one completed task')
});

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== ROLES.EMPLOYEE) {
      navigate('/login');
    } else {
      setUser(currentUser);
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
    resetForm();
    setSubmitting(false);

    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  if (!user) {
    return null;
  }

  const taskOptions = [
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

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-800">Employee Dashboard</h1>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Submit Work Details</h2>

          {submitted && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              ✅ Work details submitted successfully!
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
              <Form>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label htmlFor="employeeName" className="block text-sm font-medium text-gray-700 mb-2">
                      Employee Name *
                    </label>
                    <Field
                      type="text"
                      name="employeeName"
                      id="employeeName"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter your full name"
                    />
                    <ErrorMessage name="employeeName" component="div" className="text-red-500 text-sm mt-1" />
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
                      placeholder="Enter your employee ID"
                    />
                    <ErrorMessage name="employeeId" component="div" className="text-red-500 text-sm mt-1" />
                  </div>
                </div>

                <div className="mb-6">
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

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tasks Completed * (Select all that apply)
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {taskOptions.map((task) => (
                      <label key={task} className="flex items-center space-x-2 cursor-pointer">
                        <Field
                          type="checkbox"
                          name="tasksCompleted"
                          value={task}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700">{task}</span>
                      </label>
                    ))}
                  </div>
                  <ErrorMessage name="tasksCompleted" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                <div className="mb-6">
                  <label htmlFor="workDescription" className="block text-sm font-medium text-gray-700 mb-2">
                    Work Description *
                  </label>
                  <Field
                    as="textarea"
                    name="workDescription"
                    id="workDescription"
                    rows="5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    placeholder="Describe your work progress, achievements, and any important details..."
                  />
                  <ErrorMessage name="workDescription" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                <div className="mb-6">
                  <label htmlFor="additionalNotes" className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Notes
                  </label>
                  <Field
                    as="textarea"
                    name="additionalNotes"
                    id="additionalNotes"
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    placeholder="Any additional information or comments..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Work Details'}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;

