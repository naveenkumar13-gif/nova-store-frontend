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

function getSafeReturnUrl(search) {
  const raw = new URLSearchParams(search).get('returnUrl');
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return null;
}

/**
 * Route guard for /login and /register: redirects authenticated users to returnUrl or /.
 */
export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return <AuthCheckingFallback />;
  }

  if (isAuthenticated) {
    const target = getSafeReturnUrl(location.search) || '/';
    return <Navigate to={target} replace />;
  }

  return children ?? <Outlet />;
}
