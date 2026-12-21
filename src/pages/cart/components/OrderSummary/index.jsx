import { formatCurrency } from '../../../../utils/money';
import './OrderSummary.css';

/**
 * Order Summary breakdown card showing subtotal, discount, delivery, and total.
 */
export default function OrderSummary({ totals, currency = 'INR' }) {
  const { itemCount, subtotal, discount, deliveryFee, total } = totals;
  const itemLabel = itemCount === 1 ? '1 item' : `${itemCount} items`;

  return (
    <section className="nova-cart-card p-4" aria-labelledby="order-summary-heading">
      <h2 id="order-summary-heading" className="nova-order-summary-title">
        Order Summary
      </h2>

      <div className="nova-order-summary-rows">
        <div className="nova-order-summary-row">
          <span className="text-secondary">Subtotal ({itemLabel})</span>
          <span className="fw-semibold text-dark">{formatCurrency(subtotal, currency)}</span>
        </div>

        {discount > 0 && (
          <div className="nova-order-summary-row">
            <span className="text-secondary">Discount</span>
            <span className="fw-semibold nova-order-discount">
              &minus;{formatCurrency(discount, currency)}
            </span>
          </div>
        )}

        <div className="nova-order-summary-row">
          <span className="text-secondary">Delivery</span>
          <span className="fw-semibold text-dark">
            {deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee, currency)}
          </span>
        </div>
      </div>

      <hr className="nova-order-divider" />

      <div className="nova-order-total-row">
        <span>Total</span>
        <span>{formatCurrency(total, currency)}</span>
      </div>
    </section>
  );
}
