import { BanknoteIcon, CreditCardIcon, ShieldCheckIcon, SmartphoneIcon } from '../../../../components/Icons';
import { PAYMENT_METHODS } from '../../../../services/checkoutService';
import Button from '../../../../components/ui/Button';
import './PaymentMethod.css';

function getPaymentIcon(methodId) {
  switch (methodId) {
    case 'upi':
      return <SmartphoneIcon size={20} />;
    case 'card':
      return <CreditCardIcon size={20} />;
    case 'cod':
    default:
      return <BanknoteIcon size={20} />;
  }
}

/**
 * Step 2: Selectable Payment Method cards (UPI, Credit/Debit Card, Cash on Delivery)
 * with simulated demo payment notice.
 */
export default function PaymentMethod({ selectedMethod, onSelectMethod, onBack, onNext }) {
  return (
    <section className="nova-checkout-card p-3 p-md-4" aria-labelledby="payment-heading">
      <h2 id="payment-heading" className="nova-checkout-section-title">
        Payment Method
      </h2>
      <p className="text-secondary small mb-3">
        Choose how you would like to pay for your order.
      </p>

      <div className="d-flex flex-column gap-3" role="radiogroup" aria-label="Payment methods">
        {PAYMENT_METHODS.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <label
              key={method.id}
              className={`nova-payment-option ${isSelected ? 'is-selected' : ''}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={isSelected}
                onChange={() => onSelectMethod(method.id)}
                className="nova-payment-radio"
              />
              <span className="nova-payment-icon">{getPaymentIcon(method.id)}</span>
              <span className="nova-payment-copy">
                <span className="nova-payment-title">{method.title}</span>
                <span className="nova-payment-desc">{method.description}</span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="nova-payment-demo-notice mt-3" role="note">
        <span className="d-inline-flex flex-shrink-0 text-primary mt-1">
          <ShieldCheckIcon size={18} />
        </span>
        <div className="small text-secondary">
          <strong className="text-dark">Simulated Demo Payment:</strong> Payment is simulated for
          this assignment. No real card numbers, CVVs, banking credentials, or UPI PINs are
          collected or stored.
        </div>
      </div>

      <div className="d-flex flex-column-reverse flex-sm-row justify-content-between gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="button" variant="primary" onClick={onNext}>
          Review Order
        </Button>
      </div>
    </section>
  );
}
