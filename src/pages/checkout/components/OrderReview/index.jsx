import { formatCurrency } from '../../../../utils/money';
import { handleImageError } from '../../../../utils/productMapper';
import { SUPPORTED_COUNTRIES } from '../../../../utils/checkoutValidation';
import { getPaymentMethodLabel } from '../../../../services/checkoutService';
import Button from '../../../../components/ui/Button';
import './OrderReview.css';

/**
 * Step 3: Final review of shipping details, payment method, and cart items before placing demo order.
 */
export default function OrderReview({
  shipping,
  paymentMethod,
  items,
  totals,
  isSubmitting,
  onEditShipping,
  onEditPayment,
  onBack,
  onPlaceOrder,
}) {
  const countryLabel =
    SUPPORTED_COUNTRIES.find((c) => c.code === shipping.country)?.label || shipping.country;
  const currency = items[0]?.currency || 'INR';

  return (
    <section className="nova-checkout-card p-3 p-md-4" aria-labelledby="review-heading">
      <h2 id="review-heading" className="nova-checkout-section-title">
        Review Your Order
      </h2>
      <p className="text-secondary small mb-4">
        Confirm your shipping address, payment method, and items before placing your demo order.
      </p>

      <div className="d-flex flex-column gap-3">
        <div className="nova-review-box">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
            <h3 className="nova-review-box-title mb-0">Shipping Information</h3>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              onClick={onEditShipping}
            >
              Edit Shipping
            </button>
          </div>
          <div className="small text-secondary lh-base">
            <div className="fw-semibold text-dark">{shipping.fullName}</div>
            <div>
              {shipping.street}
              {shipping.apartment ? `, ${shipping.apartment}` : ''}
            </div>
            <div>
              {shipping.city}, {shipping.state} {shipping.postalCode}
            </div>
            <div>{countryLabel}</div>
            <div className="mt-1">
              {shipping.email} &middot; {shipping.phone}
            </div>
          </div>
        </div>

        <div className="nova-review-box">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
            <h3 className="nova-review-box-title mb-0">Payment Method</h3>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              onClick={onEditPayment}
            >
              Edit Payment
            </button>
          </div>
          <div className="small fw-semibold text-dark">
            {getPaymentMethodLabel(paymentMethod)}{' '}
            <span className="text-secondary fw-normal">(Simulated Demo)</span>
          </div>
        </div>

        <div className="nova-review-box">
          <h3 className="nova-review-box-title mb-3">
            Order Items ({totals.itemCount})
          </h3>
          <div className="d-flex flex-column gap-2">
            {items.map((item) => {
              const variantParts = [item.color, item.storage].filter(Boolean);
              const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
              return (
                <div key={item.itemKey} className="nova-review-item-row">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="nova-review-item-thumb"
                    loading="lazy"
                    decoding="async"
                    onError={handleImageError}
                  />
                  <div className="flex-grow-1 min-width-0">
                    <div className="small fw-bold text-dark text-truncate">{item.name}</div>
                    <div className="small text-secondary">
                      Qty: {item.quantity}
                      {variantParts.length > 0 ? ` · ${variantParts.join(' · ')}` : ''}
                    </div>
                  </div>
                  <div className="small fw-bold text-dark text-nowrap">
                    {formatCurrency(lineTotal, item.currency || currency)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="d-flex flex-column-reverse flex-sm-row justify-content-between gap-2 pt-4">
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onBack}>
          Back
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={isSubmitting || items.length === 0}
          onClick={onPlaceOrder}
        >
          {isSubmitting ? 'Placing Demo Order...' : 'Place Demo Order'}
        </Button>
      </div>
    </section>
  );
}
