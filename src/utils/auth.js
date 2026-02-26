const STORAGE_KEY = 'work_progress_auth';
const USERS_KEY = 'work_progress_users';
const SUBMISSIONS_KEY = 'work_progress_submissions';

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  EMPLOYEE: 'employee'
};

export const initializeDefaultUsers = () => {
  const existingUsers = localStorage.getItem(USERS_KEY);
  if (!existingUsers) {
    const defaultUsers = [
      { id: 1, username: 'admin', password: 'admin123', role: ROLES.ADMIN, name: 'Admin User' },
      { id: 2, username: 'manager', password: 'manager123', role: ROLES.MANAGER, name: 'Manager User' },
      { id: 3, username: 'employee', password: 'employee123', role: ROLES.EMPLOYEE, name: 'Employee User' }
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  }
};

export const login = (username, password, role) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const user = users.find(u => u.username === username && u.password === password && u.role === role);
  
  if (user) {
    const authData = {
      userId: user.id,
      username: user.username,
      role: user.role,
      name: user.name
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
    return authData;
  }
  return null;
};

export const logout = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getCurrentUser = () => {
  const authData = localStorage.getItem(STORAGE_KEY);
  return authData ? JSON.parse(authData) : null;
};

export const isAuthenticated = () => {
  return getCurrentUser() !== null;
};

export const hasRole = (role) => {
  const user = getCurrentUser();
  return user && user.role === role;
};

export const saveSubmission = (submission) => {
  const submissions = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || '[]');
  const newSubmission = {
    id: Date.now(),
    ...submission,
    submittedAt: new Date().toISOString()
  };
  submissions.push(newSubmission);
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(submissions));
  return newSubmission;
};

export const getSubmissions = (userRole, userId) => {
  const submissions = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || '[]');
  
  if (userRole === ROLES.ADMIN || userRole === ROLES.MANAGER) {
    return submissions;
  } else if (userRole === ROLES.EMPLOYEE) {
    return submissions.filter(s => s.employeeId === userId);
  }
  return [];
};

export const getUsers = () => {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
};

export const registerEmployee = (employeeData) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  
  const existingUser = users.find(u => u.username === employeeData.username);
  if (existingUser) {
    return { success: false, message: 'Username already exists' };
  }

  const existingEmployeeId = users.find(u => u.employeeId === employeeData.employeeId);
  if (existingEmployeeId) {
    return { success: false, message: 'Employee ID already exists' };
  }

  const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
  
  const newEmployee = {
    id: newId,
    username: employeeData.username,
    password: employeeData.password,
    role: ROLES.EMPLOYEE,
    name: employeeData.name,
    employeeId: employeeData.employeeId,
    department: employeeData.department
  };

  users.push(newEmployee);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  console.log('👤 Employee registered successfully:', newEmployee);
  return { success: true, message: 'Employee registered successfully', user: newEmployee };
};

