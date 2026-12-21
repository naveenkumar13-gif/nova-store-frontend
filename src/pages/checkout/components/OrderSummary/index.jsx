import { formatCurrency } from '../../../../utils/money';
import { handleImageError } from '../../../../utils/productMapper';
import './OrderSummary.css';

/**
 * Sticky right-column Checkout Order Summary showing live cart items, variants, and totals.
 */
export default function OrderSummary({ items, totals, appliedCoupon }) {
  const { itemCount, subtotal, discount, deliveryFee, total } = totals;
  const currency = items[0]?.currency || 'INR';
  const itemLabel = itemCount === 1 ? '1 item' : `${itemCount} items`;

  return (
    <aside className="nova-checkout-card nova-checkout-summary p-3 p-md-4" aria-labelledby="checkout-summary-heading">
      <h2 id="checkout-summary-heading" className="nova-checkout-summary-title">
        Order Summary
      </h2>

      <div className="nova-checkout-summary-items">
        {items.map((item) => {
          const variantParts = [item.color, item.storage].filter(Boolean);
          const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
          return (
            <div key={item.itemKey} className="nova-checkout-summary-item">
              <img
                src={item.image}
                alt={item.name}
                className="nova-checkout-summary-thumb"
                loading="lazy"
                decoding="async"
                onError={handleImageError}
              />
              <div className="flex-grow-1 min-width-0">
                <div className="nova-checkout-summary-name">{item.name}</div>
                <div className="nova-checkout-summary-meta">
                  Qty: {item.quantity}
                  {variantParts.length > 0 ? ` · ${variantParts.join(' · ')}` : ''}
                </div>
              </div>
              <div className="nova-checkout-summary-line-price">
                {formatCurrency(lineTotal, item.currency || currency)}
              </div>
            </div>
          );
        })}
      </div>

      <hr className="nova-checkout-summary-divider" />

      <div className="nova-checkout-summary-rows">
        <div className="nova-checkout-summary-row">
          <span className="text-secondary">Subtotal ({itemLabel})</span>
          <span className="fw-semibold text-dark">{formatCurrency(subtotal, currency)}</span>
        </div>

        {discount > 0 && (
          <div className="nova-checkout-summary-row">
            <span className="text-secondary">
              Coupon Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ''}
            </span>
            <span className="fw-semibold text-success">
              &minus;{formatCurrency(discount, currency)}
            </span>
          </div>
        )}

        <div className="nova-checkout-summary-row">
          <span className="text-secondary">Delivery</span>
          <span className="fw-semibold text-dark">
            {deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee, currency)}
          </span>
        </div>
      </div>

      <hr className="nova-checkout-summary-divider" />

      <div className="nova-checkout-summary-total">
        <span>Total</span>
        <span>{formatCurrency(total, currency)}</span>
      </div>
    </aside>
  );
}
