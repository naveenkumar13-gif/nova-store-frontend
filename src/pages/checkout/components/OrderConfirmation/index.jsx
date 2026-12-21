import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckIcon } from '../../../../components/Icons';
import { formatCurrency } from '../../../../utils/money';
import './OrderConfirmation.css';

/**
 * Demo Order Confirmation view with animated green checkmark, local order reference, and totals.
 */
export default function OrderConfirmation({ order }) {
  const prefersReducedMotion = useReducedMotion();
  const currency = order.items[0]?.currency || 'INR';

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

      <span className="nova-demo-order-pill mb-2">Demo Order</span>

      <h1 id="order-confirmed-heading" className="nova-confirm-title mb-2">
        Order Confirmed
      </h1>

      <p className="text-secondary small mb-4">
        Thank you, <strong>{order.shipping.fullName}</strong>. This is a simulated demo order for
        NOVA STORE—no real payment was charged.
      </p>

      <div className="nova-confirm-details text-start mb-4">
        <div className="nova-confirm-row">
          <span className="text-secondary">Demo Order Reference</span>
          <span className="fw-bold text-dark">{order.orderReference}</span>
        </div>
        <div className="nova-confirm-row">
          <span className="text-secondary">Payment Method</span>
          <span className="fw-semibold text-dark">{order.paymentMethodLabel} (Simulated)</span>
        </div>
        <div className="nova-confirm-row">
          <span className="text-secondary">Order Total</span>
          <span className="fw-bold text-dark">
            {formatCurrency(order.totals.total, currency)}
          </span>
        </div>
      </div>

      <Link to="/products" className="btn btn-nova-primary px-4 py-2 fw-semibold">
        Continue Shopping
      </Link>
    </section>
  );
}
