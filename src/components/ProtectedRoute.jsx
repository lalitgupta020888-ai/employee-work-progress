import { Navigate } from 'react-router-dom';
import { getCurrentUser, homePathForRole } from '../utils/auth';

const ProtectedRoute = ({ children, requiredRole }) => {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Signed in, but on someone else's screen — send them to their own workspace.
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
