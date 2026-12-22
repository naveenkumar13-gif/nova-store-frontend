import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOrder, useOrders } from '../../hooks/useOrders';
import { usePageMeta } from '../../hooks/usePageMeta';
import { getPaymentMethodLabel } from '../../services/checkoutService';
import { normalizeBackendError } from '../../services/httpClient';
import { formatCurrency } from '../../utils/money';
import { FALLBACK_PRODUCT_IMAGE, handleImageError } from '../../utils/productMapper';
import { CartIcon } from '../../components/Icons';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import './Orders.css';

function formatOrderDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function OrderDetailsPanel({ orderId }) {
  const { data: order, isLoading, error, refetch } = useOrder(orderId);

  if (isLoading) {
    return (
      <div className="nova-order-details-panel p-3 p-sm-4">
        <LoadingState variant="orders" label="Loading order details..." />
      </div>
    );
  }

  if (error) {
    const normalized = normalizeBackendError(error);
    return (
      <div className="nova-order-details-panel p-3 p-sm-4">
        <ErrorState
          title="Could not load order details"
          message={normalized.message}
          onRetry={refetch}
        />
      </div>
    );
  }

  if (!order) return null;

  const addr = order.shipping_address || {};
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="nova-order-details-panel p-3 p-sm-4">
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <h3 className="h6 fw-bold text-dark mb-3">Items ({items.length})</h3>
          <div className="d-flex flex-column gap-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="d-flex justify-content-between align-items-center gap-3 bg-white border rounded-3 p-2 px-3 small"
              >
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={item.product_image || FALLBACK_PRODUCT_IMAGE}
                    alt={item.product_name}
                    className="nova-order-thumb"
                    loading="lazy"
                    decoding="async"
                    onError={handleImageError}
                  />
                  <div>
                    <div className="fw-semibold text-dark">{item.product_name}</div>
                    <div className="text-secondary">
                      SKU: {item.product_sku} &middot; Qty: {item.quantity} &times;{' '}
                      {formatCurrency(item.unit_price, 'INR')}
                    </div>
                  </div>
                </div>
                <div className="fw-bold text-dark text-nowrap">
                  {formatCurrency(item.line_total, 'INR')}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-12 col-lg-5 d-flex flex-column gap-3">
          <div className="bg-white border rounded-3 p-3 small">
            <div className="fw-bold text-dark mb-2">Shipping Address</div>
            <div className="text-dark fw-semibold">{addr.fullName}</div>
            <div className="text-secondary">
              {addr.addressLine1}
              {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
            </div>
            <div className="text-secondary">
              {addr.city}, {addr.state} {addr.postalCode}
            </div>
            <div className="text-secondary">Phone: {addr.phone}</div>
          </div>

          <div className="bg-white border rounded-3 p-3 small d-flex flex-column gap-1">
            <div className="fw-bold text-dark mb-1">Price Breakdown</div>
            <div className="d-flex justify-content-between">
              <span className="text-secondary">Subtotal</span>
              <span>{formatCurrency(order.subtotal, 'INR')}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="d-flex justify-content-between text-success">
                <span>Discount</span>
                <span>&minus;{formatCurrency(order.discount_amount, 'INR')}</span>
              </div>
            )}
            <div className="d-flex justify-content-between">
              <span className="text-secondary">Tax (GST)</span>
              <span>{formatCurrency(order.tax_amount, 'INR')}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-secondary">Shipping</span>
              <span>
                {order.shipping_amount === 0
                  ? 'Free'
                  : formatCurrency(order.shipping_amount, 'INR')}
              </span>
            </div>
            <hr className="my-1" />
            <div className="d-flex justify-content-between fw-bold text-dark">
              <span>Total</span>
              <span>{formatCurrency(order.total_amount, 'INR')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Dedicated My Orders page showing authenticated user's order history and expandable details.
 */
export default function OrdersPage() {
  usePageMeta({
    title: 'My Orders — NOVA STORE',
    description: 'View your NOVA STORE order history, payment methods, statuses, and item details.',
  });

  const { data: orders = [], isLoading, error, refetch } = useOrders();
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const toggleDetails = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <div className="d-flex flex-column gap-3">
      <nav aria-label="Breadcrumb" className="nova-orders-breadcrumb">
        <Link to="/">Home</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <span className="fw-semibold text-dark">My Orders</span>
      </nav>

      <h1 className="nova-orders-title">My Orders</h1>

      {isLoading ? (
        <div className="bg-white border rounded-4 p-4">
          <LoadingState variant="orders" label="Loading your orders..." />
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load your orders"
          message={normalizeBackendError(error).message}
          onRetry={refetch}
        />
      ) : orders.length === 0 ? (
        <div className="py-3">
          <EmptyState
            icon={<CartIcon size={32} />}
            title="No orders yet"
            message="You have not placed any orders yet."
          >
            <Link to="/products" className="btn btn-nova-primary px-4 py-2 fw-semibold">
              Continue Shopping
            </Link>
          </EmptyState>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3 mt-1">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const itemCount = Number(order.item_count) || 0;
            const itemLabel = itemCount === 1 ? '1 item' : `${itemCount} items`;

            return (
              <article key={order.id} className="nova-order-card">
                <div className="p-3 p-sm-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={order.product_image || FALLBACK_PRODUCT_IMAGE}
                      alt={order.item_names || order.order_number}
                      className="nova-order-thumb"
                      loading="lazy"
                      decoding="async"
                      onError={handleImageError}
                    />
                    <div className="d-flex flex-column gap-1">
                      <div className="fw-bold text-dark">
                        {order.item_names || order.order_number}
                      </div>
                      <div className="d-flex flex-wrap align-items-center gap-3 gap-md-4 small">
                        <div>
                          <span className="text-secondary">Order: </span>
                          <span className="fw-semibold text-dark">{order.order_number}</span>
                        </div>

                        <div>
                          <span className="text-secondary">Date: </span>
                          <span className="fw-medium text-dark">{formatOrderDate(order.created_at)}</span>
                        </div>

                        <div>
                          <span className="text-secondary">Items: </span>
                          <span className="fw-medium text-dark">{itemLabel}</span>
                        </div>

                        <div>
                          <span className="text-secondary">Payment: </span>
                          <span className="fw-medium text-dark">
                            {getPaymentMethodLabel(order.payment_method)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-3 justify-content-between justify-content-md-end">
                    <div className="text-md-end">
                      <div className="small text-secondary">Total</div>
                      <div className="fw-bold text-dark">
                        {formatCurrency(order.total_amount, 'INR')}
                      </div>
                    </div>

                    <span className="nova-order-status-badge">{order.status}</span>

                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm fw-semibold px-3"
                      aria-expanded={isExpanded}
                      onClick={() => toggleDetails(order.id)}
                    >
                      {isExpanded ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>
                </div>

                {isExpanded && <OrderDetailsPanel orderId={order.id} />}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
