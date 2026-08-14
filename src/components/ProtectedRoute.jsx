import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FullPageLoader } from './ui/Loading';
import { homePathForRole } from '../utils/constants';

/**
 * Client-side convenience guard only — every endpoint enforces the same rules
 * server-side, so bypassing this in the browser gains nothing.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isLoading, user } = useAuth();

  if (isLoading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  // Signed in, but on someone else's screen — send them to their own workspace.
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
