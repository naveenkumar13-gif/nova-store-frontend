import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useOrders';
import { useToast } from '../../hooks/useToast';
import { usePageMeta } from '../../hooks/usePageMeta';
import { normalizeBackendError } from '../../services/httpClient';
import { formatCurrency } from '../../utils/money';
import { FALLBACK_PRODUCT_IMAGE, handleImageError } from '../../utils/productMapper';
import { CartIcon } from '../../components/Icons';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import './Account.css';

function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getInitials(user) {
  const name = user?.name?.trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  return user?.email?.[0]?.toUpperCase() || 'U';
}

/**
 * Dedicated Account Dashboard page for authenticated NOVA STORE users.
 */
export default function AccountPage() {
  usePageMeta({
    title: 'My Account — NOVA STORE',
    description: 'Manage your NOVA STORE profile details and view recent orders.',
  });

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data: orders = [], isLoading: ordersLoading, error: ordersError, refetch } = useOrders();
  const toast = useToast();

  const handleSignOut = async () => {
    await logout();
    toast.info('Signed out successfully.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="d-flex flex-column gap-3">
      <nav aria-label="Breadcrumb" className="nova-account-breadcrumb">
        <Link to="/">Home</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <span className="fw-semibold text-dark">My Account</span>
      </nav>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <h1 className="nova-account-title">My Account</h1>
        <Button variant="outline" onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>

      <div className="row g-4 align-items-start mt-1">
        <div className="col-12 col-lg-5">
          <section className="nova-account-card p-4" aria-labelledby="profile-heading">
            <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
              <div className="nova-account-avatar-lg" aria-hidden="true">
                {getInitials(user)}
              </div>
              <div>
                <h2 id="profile-heading" className="h5 fw-bold text-dark mb-0">
                  {user?.name || 'Customer'}
                </h2>
                <div className="small text-secondary">{user?.email}</div>
              </div>
            </div>

            <div className="nova-account-meta-grid small">
              <div>
                <div className="text-secondary">Email</div>
                <div className="fw-semibold text-dark text-break">{user?.email || '—'}</div>
              </div>

              <div>
                <div className="text-secondary">Phone</div>
                <div className="fw-semibold text-dark">{user?.phone || 'Not provided'}</div>
              </div>

              <div>
                <div className="text-secondary">Account Role</div>
                <div className="fw-semibold text-dark text-capitalize">{user?.role || 'customer'}</div>
              </div>

              <div>
                <div className="text-secondary">Member Since</div>
                <div className="fw-semibold text-dark">{formatDate(user?.created_at)}</div>
              </div>

              <div>
                <div className="text-secondary">Total Orders</div>
                <div className="fw-bold text-primary">
                  {ordersLoading ? '—' : orders.length}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="col-12 col-lg-7">
          <section className="nova-account-card p-4" aria-labelledby="recent-orders-heading">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <h2 id="recent-orders-heading" className="h5 fw-bold text-dark mb-0">
                Recent Orders
              </h2>
              <Link to="/orders" className="small fw-semibold text-decoration-none">
                View All Orders
              </Link>
            </div>

            {ordersLoading ? (
              <LoadingState variant="orders" label="Loading recent orders..." />
            ) : ordersError ? (
              <ErrorState
                title="Could not load recent orders"
                message={normalizeBackendError(ordersError).message}
                onRetry={refetch}
              />
            ) : orders.length === 0 ? (
              <EmptyState
                icon={<CartIcon size={28} />}
                title="No orders yet"
                message="You have not placed any orders yet."
              >
                <Link to="/products" className="btn btn-nova-primary btn-sm px-3 fw-semibold">
                  Continue Shopping
                </Link>
              </EmptyState>
            ) : (
              <div className="d-flex flex-column gap-3">
                {orders.slice(0, 5).map((order) => {
                  const itemCount = Number(order.item_count) || 0;
                  const itemLabel = itemCount === 1 ? '1 item' : `${itemCount} items`;

                  return (
                    <div
                      key={order.id}
                      className="border rounded-3 p-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                    >
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={order.product_image || FALLBACK_PRODUCT_IMAGE}
                          alt={order.item_names || order.order_number}
                          className="nova-account-order-thumb"
                          loading="lazy"
                          decoding="async"
                          onError={handleImageError}
                        />
                        <div>
                          <div className="fw-bold text-dark">
                            {order.item_names || order.order_number}
                          </div>
                          <div className="small text-secondary">
                            {order.order_number} &middot; {formatDate(order.created_at)} &middot;{' '}
                            {itemLabel}
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-3 justify-content-between justify-content-sm-end">
                        <div className="text-sm-end">
                          <div className="fw-bold text-dark">
                            {formatCurrency(order.total_amount, 'INR')}
                          </div>
                          <div className="small text-primary text-capitalize fw-semibold">
                            {order.status}
                          </div>
                        </div>
                        <Link
                          to="/orders"
                          className="btn btn-outline-primary btn-sm fw-semibold text-nowrap"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
