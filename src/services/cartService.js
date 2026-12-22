import { backendClient } from './httpClient';

export async function fetchCart() {
  const { data } = await backendClient.get('/cart');
  return data.data;
}

export async function addCartItemRequest({ productId, quantity = 1 }) {
  const { data } = await backendClient.post('/cart/items', {
    product_id: Number(productId),
    quantity: Number(quantity),
  });
  return data.data;
}

export async function updateCartItemRequest({ productId, quantity }) {
  const { data } = await backendClient.patch(`/cart/items/${Number(productId)}`, {
    quantity: Number(quantity),
  });
  return data.data;
}

export async function removeCartItemRequest(productId) {
  const { data } = await backendClient.delete(`/cart/items/${Number(productId)}`);
  return data.data;
}

export async function clearCartRequest() {
  const { data } = await backendClient.delete('/cart');
  return data.data;
}

export async function validateCouponRequest(code) {
  const { data } = await backendClient.post('/coupons/validate', { code });
  return data.data;
}
