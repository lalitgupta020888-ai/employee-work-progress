import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import EmployeeDashboard from './components/EmployeeDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import { FullPageLoader } from './components/ui/Loading';
import { ROLES, homePathForRole } from './utils/constants';
import { hideSplash } from './utils/native';

/** Signed-in visitors skip the auth screens and land in their workspace. */
const PublicOnlyRoute = ({ children }) => {
  const { isLoading, user } = useAuth();

  if (isLoading) return <FullPageLoader label="Checking your session…" />;
  if (user) return <Navigate to={homePathForRole(user.role)} replace />;
  return children;
};

const RootRedirect = () => {
  const { isLoading, user } = useAuth();

  if (isLoading) return <FullPageLoader />;
  return <Navigate to={user ? homePathForRole(user.role) : '/login'} replace />;
};

const AppRoutes = () => {
  const { isLoading } = useAuth();

  // Keep the native splash up until we know which screen to show.
  useEffect(() => {
    if (!isLoading) hideSplash();
  }, [isLoading]);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/employee"
        element={
          <ProtectedRoute requiredRole={ROLES.EMPLOYEE}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager"
        element={
          <ProtectedRoute requiredRole={ROLES.MANAGER}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMIN}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
