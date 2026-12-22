import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { fetchOrderHistory } from '../../services/checkoutService';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';
import { usePageMeta } from '../../hooks/usePageMeta';
import { formatCurrency } from '../../utils/money';
import AuthBanner from './components/AuthBanner';
import AuthTabs from './components/AuthTabs';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Button from '../../components/ui/Button';
import './Auth.css';

function getSafeReturnUrl(search) {
  const raw = new URLSearchParams(search).get('returnUrl');
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return null;
}

/**
 * Unified Login, Registration, and Account/Order History page.
 */
export default function AuthPage({ initialTab = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, isAuthLoading, setAuthUser, logout } = useAuth();
  const { refreshCart } = useCart();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(initialTab);

  usePageMeta({
    title: activeTab === 'register' ? 'Create Account — NOVA STORE' : 'Sign In — NOVA STORE',
    description: 'Sign in or create a NOVA STORE account to manage your cart and orders.',
  });

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!currentUser) {
      return undefined;
    }

    let active = true;
    fetchOrderHistory()
      .then((list) => {
        if (active) {
          setOrders(Array.isArray(list) ? list : []);
          setOrdersError('');
        }
      })
      .catch(() => {
        if (active) setOrdersError('Unable to load order history.');
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setStatusMessage('');
    const targetPath = tab === 'register' ? '/register' : '/login';
    navigate(`${targetPath}${location.search}`, { replace: true });
  };

  const handleAuthSuccess = async (user, message) => {
    setOrdersLoading(true);
    setAuthUser(user);
    setStatusMessage(message);
    await refreshCart({ silent: true });

    const returnUrl = getSafeReturnUrl(location.search) || '/';
    navigate(returnUrl, { replace: true });
  };

  const handleSignOut = async () => {
    await logout();
    setOrders([]);
    setStatusMessage('');
    await refreshCart({ silent: true });
    toast.info('Signed out successfully.');
  };

  return (
    <div className="nova-auth-shell">
      <div className="nova-auth-card">
        <div className="nova-auth-left">
          <AuthBanner activeTab={activeTab} />
        </div>

        <div className="nova-auth-right d-flex flex-column justify-content-center">
          <AuthTabs activeTab={activeTab} onSelectTab={handleSelectTab} />

          {isAuthLoading ? (
            <div className="py-4 text-center text-secondary small" role="status">
              <div className="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true" />
              Checking session...
            </div>
          ) : currentUser ? (
            <div className="d-flex flex-column gap-3 py-2">
              <div className="alert alert-success mb-0" role="status">
                <div className="fw-bold mb-1">
                  {statusMessage || 'Signed in'}
                </div>
                <div className="small">
                  Signed in as <strong>{currentUser.name}</strong> ({currentUser.email}).
                </div>
              </div>

              <div className="border rounded p-3 bg-light">
                <div className="fw-semibold small mb-2">Order History</div>
                {ordersLoading ? (
                  <div className="small text-secondary">Loading orders...</div>
                ) : ordersError ? (
                  <div className="small text-danger">{ordersError}</div>
                ) : orders.length === 0 ? (
                  <div className="small text-secondary">No orders placed yet.</div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="d-flex justify-content-between align-items-center small border-bottom pb-1"
                      >
                        <div>
                          <div className="fw-semibold text-dark">{order.order_number}</div>
                          <div className="text-secondary text-capitalize">{order.status}</div>
                        </div>
                        <div className="fw-bold text-dark">
                          {formatCurrency(order.total_amount, 'INR')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="d-flex flex-wrap gap-2">
                <Link to="/products" className="btn btn-nova-primary">
                  Continue Shopping
                </Link>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            </div>
          ) : activeTab === 'login' ? (
            <LoginForm
              onSwitchToRegister={() => handleSelectTab('register')}
              onAuthSuccess={handleAuthSuccess}
            />
          ) : (
            <RegisterForm
              onSwitchToLogin={() => handleSelectTab('login')}
              onAuthSuccess={handleAuthSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
