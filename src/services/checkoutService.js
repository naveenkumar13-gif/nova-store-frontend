import { backendClient } from './httpClient';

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
  return PAYMENT_METHODS.find((m) => m.id === methodId)?.title || methodId?.toUpperCase() || 'Payment';
}

export async function createBackendOrder({ shipping, paymentMethod, appliedCoupon, notes }) {
  const payload = {
    payment_method: paymentMethod || 'cod',
    shipping_address: {
      fullName: shipping.fullName,
      phone: shipping.phone,
      addressLine1: shipping.street,
      ...(shipping.apartment ? { addressLine2: shipping.apartment } : {}),
      city: shipping.city,
      state: shipping.state,
      postalCode: shipping.postalCode,
      country: shipping.country === 'IN' ? 'India' : shipping.country || 'India',
    },
    ...(appliedCoupon?.code ? { coupon_code: appliedCoupon.code } : {}),
    ...(notes ? { notes } : {}),
  };

  const { data } = await backendClient.post('/orders', payload);
  return data.data.order;
}

export async function fetchOrderHistory() {
  const { data } = await backendClient.get('/orders');
  return data.data.orders;
}

export async function fetchOrderById(orderId) {
  const { data } = await backendClient.get(`/orders/${Number(orderId)}`);
  return data.data.order;
}
