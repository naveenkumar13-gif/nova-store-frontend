import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckIcon } from '../../../../components/Icons';
import { formatCurrency } from '../../../../utils/money';
import { getPaymentMethodLabel } from '../../../../services/checkoutService';
import './OrderConfirmation.css';

/**
 * Order Confirmation view showing persisted backend order number, status, and totals.
 */
export default function OrderConfirmation({ order }) {
  const prefersReducedMotion = useReducedMotion();
  const recipientName = order.shipping_address?.fullName || order.shipping?.fullName || 'Customer';
  const orderNumber = order.order_number || order.orderReference;
  const paymentLabel = getPaymentMethodLabel(order.payment_method || order.paymentMethod);
  const totalAmount = order.total_amount ?? order.totals?.total ?? 0;

  return (
    <section
      className="nova-checkout-card p-4 p-md-5 text-center mx-auto"
      style={{ maxWidth: '640px' }}
      aria-labelledby="order-confirmed-heading"
    >
      <motion.div
        className="nova-confirm-badge mx-auto mb-3"
        initial={prefersReducedMotion ? false : { scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        aria-hidden="true"
      >
        <CheckIcon size={32} />
      </motion.div>

      <span className="nova-demo-order-pill mb-2 text-capitalize">{order.status || 'pending'}</span>

      <h1 id="order-confirmed-heading" className="nova-confirm-title mb-2">
        Order Confirmed
      </h1>

      <p className="text-secondary small mb-4">
        Thank you, <strong>{recipientName}</strong>. Your NOVA STORE order has been placed.
      </p>

      <div className="nova-confirm-details text-start mb-4">
        <div className="nova-confirm-row">
          <span className="text-secondary">Order Number</span>
          <span className="fw-bold text-dark">{orderNumber}</span>
        </div>
        <div className="nova-confirm-row">
          <span className="text-secondary">Payment Method</span>
          <span className="fw-semibold text-dark">{paymentLabel}</span>
        </div>
        <div className="nova-confirm-row">
          <span className="text-secondary">Order Total</span>
          <span className="fw-bold text-dark">
            {formatCurrency(totalAmount, 'INR')}
          </span>
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link to="/products" className="btn btn-nova-primary px-4 py-2 fw-semibold">
          Continue Shopping
        </Link>
        <Link to="/orders" className="btn btn-outline-secondary px-4 py-2 fw-semibold">
          View Orders
        </Link>
      </div>
    </section>
  );
}
