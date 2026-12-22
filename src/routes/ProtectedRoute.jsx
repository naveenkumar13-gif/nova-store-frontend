import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function AuthCheckingFallback() {
  return (
    <div className="py-5 text-center text-secondary small" role="status" aria-live="polite">
      <div className="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true" />
      Checking authentication...
    </div>
  );
}

/**
 * Route guard that redirects unauthenticated users to /login with returnUrl preserved.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return <AuthCheckingFallback />;
  }

  if (!isAuthenticated) {
    const requestedPath = `${location.pathname}${location.search}${location.hash}`;
    const loginUrl = `/login?returnUrl=${encodeURIComponent(requestedPath)}`;
    return <Navigate to={loginUrl} replace />;
  }

  return children ?? <Outlet />;
}
