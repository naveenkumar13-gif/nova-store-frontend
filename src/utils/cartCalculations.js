const FREE_DELIVERY_THRESHOLD = 999;
const STANDARD_DELIVERY_FEE = 99;

const COUPONS = {
  NOVA5000: {
    code: 'NOVA5000',
    type: 'flat',
    value: 5000,
    minSubtotal: 20000,
    label: 'Flat ₹5,000 off on orders above ₹20,000',
  },
  NOVA10: {
    code: 'NOVA10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: '10% off your entire order',
  },
  SAVE500: {
    code: 'SAVE500',
    type: 'flat',
    value: 500,
    minSubtotal: 2000,
    label: 'Flat ₹500 off on orders above ₹2,000',
  },
};

/**
 * Validates a coupon code against the current cart subtotal.
 */
export function validateCoupon(rawCode, subtotal) {
  const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';
  if (!code) {
    return { valid: false, error: 'Please enter a coupon code.' };
  }

  const coupon = COUPONS[code];
  if (!coupon) {
    return {
      valid: false,
      error: 'Invalid coupon code. Try NOVA5000, NOVA10, or SAVE500.',
    };
  }

  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      error: `Coupon ${coupon.code} requires a minimum order of ₹${coupon.minSubtotal.toLocaleString('en-IN')}.`,
    };
  }

  return { valid: true, coupon };
}

/**
 * Computes cart subtotal, discount, delivery fee, and final total.
 */
export function calculateCartTotals(items = [], appliedCoupon = null) {
  const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  let discount = 0;
  if (appliedCoupon && subtotal > 0 && subtotal >= (appliedCoupon.minSubtotal || 0)) {
    if (appliedCoupon.type === 'flat') {
      discount = Math.min(subtotal, appliedCoupon.value);
    } else if (appliedCoupon.type === 'percent') {
      discount = Math.min(subtotal, Math.round((subtotal * appliedCoupon.value) / 100));
    }
  }

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return {
    itemCount,
    subtotal,
    discount,
    deliveryFee,
    total,
  };
}
