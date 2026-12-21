import { ShieldCheckIcon } from '../../../../components/Icons';
import './CheckoutNotice.css';

/**
 * Security reassurance notice below the checkout CTA.
 */
export default function CheckoutNotice() {
  return (
    <div className="nova-cart-card p-3 nova-checkout-notice">
      <span className="nova-checkout-notice-icon">
        <ShieldCheckIcon size={20} />
      </span>
      <div>
        <div className="nova-checkout-notice-title">Secure Checkout</div>
        <div className="nova-checkout-notice-text">Your payment information is safe with us.</div>
      </div>
    </div>
  );
}
