/**
 * Checkout service boundary for NOVA STORE.
 * Currently generates a local demo order confirmation; ready for future backend API integration.
 */

export const PAYMENT_METHODS = [
  {
    id: 'upi',
    title: 'UPI',
    description: 'Google Pay, PhonePe and Paytm',
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    description: 'Visa, Mastercard and RuPay',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    description: 'Pay when your order arrives',
  },
];

export function getPaymentMethodLabel(methodId) {
  return PAYMENT_METHODS.find((m) => m.id === methodId)?.title || 'Demo Payment';
}

function generateDemoOrderReference() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  const suffix = Date.now().toString(36).toUpperCase().slice(-4);
  return `NOVA-DEMO-${randomDigits}-${suffix}`;
}

/**
 * Simulates submitting a demo order and returns a local confirmation payload.
 * Never collects or persists sensitive payment credentials.
 */
export async function submitDemoOrder({ shipping, paymentMethod, items, totals, appliedCoupon }) {
  return {
    orderReference: generateDemoOrderReference(),
    isDemo: true,
    placedAt: new Date().toISOString(),
    shipping: { ...shipping },
    paymentMethod,
    paymentMethodLabel: getPaymentMethodLabel(paymentMethod),
    items: items.map((item) => ({ ...item })),
    totals: { ...totals },
    appliedCoupon: appliedCoupon ? { ...appliedCoupon } : null,
  };
}
