import { useState } from 'react';
import { TagIcon } from '../../../../components/Icons';
import { useToast } from '../../../../hooks/useToast';
import './CouponForm.css';

const SAMPLE_COUPONS = [
  { code: 'SAVE500', hint: 'Save ₹500 on orders above ₹2,000' },
  { code: 'NOVA10', hint: '10% off your order' },
];

/**
 * Coupon code input card with apply/remove feedback.
 */
export default function CouponForm({ appliedCoupon, onApplyCoupon, onRemoveCoupon }) {
  const [code, setCode] = useState(appliedCoupon?.code || '');
  const [isApplying, setIsApplying] = useState(false);
  const toast = useToast();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsApplying(true);
    try {
      const result = await onApplyCoupon(code);
      if (result.valid) {
        toast.success(`Applied ${result.coupon.code}: ${result.coupon.label}`);
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemove = () => {
    onRemoveCoupon();
    setCode('');
    toast.info('Coupon removed.');
  };

  return (
    <section className="nova-cart-card p-3 p-sm-4" aria-labelledby="coupon-heading">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <span className="text-dark d-inline-flex">
            <TagIcon size={18} />
          </span>
          <h2 id="coupon-heading" className="nova-coupon-title mb-0">
            Have a coupon?
          </h2>
        </div>

        {appliedCoupon && (
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-danger text-decoration-none fw-semibold"
            onClick={handleRemove}
          >
            Remove ({appliedCoupon.code})
          </button>
        )}
      </div>

      <form className="nova-coupon-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          className="form-control nova-coupon-input"
          placeholder="Enter coupon code (e.g. SAVE500)"
          aria-label="Coupon code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
          }}
        />
        <button type="submit" className="btn nova-coupon-apply-btn" disabled={isApplying}>
          {isApplying ? 'Applying...' : 'Apply'}
        </button>
      </form>

      <div className="nova-coupon-hints" aria-label="Available coupon references">
        <span className="nova-coupon-hints-label">Available codes:</span>
        <div className="nova-coupon-hints-list">
          {SAMPLE_COUPONS.map((item) => (
            <button
              key={item.code}
              type="button"
              className="nova-coupon-hint-chip"
              title={item.hint}
              onClick={() => setCode(item.code)}
            >
              <span className="nova-coupon-hint-code">{item.code}</span>
              <span className="nova-coupon-hint-desc">{item.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
