import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartContext } from './cartContextInstance';
import { useToast } from '../hooks/useToast';
import { backendClient, normalizeBackendError } from '../services/httpClient';
import {
  addCartItemRequest,
  clearCartRequest,
  removeCartItemRequest,
  updateCartItemRequest,
  validateCouponRequest,
} from '../services/cartService';

const FREE_DELIVERY_THRESHOLD = 10000;
const FLAT_DELIVERY_FEE = 199;

function mapBackendCartItem(item) {
  return {
    itemKey: String(item.product_id),
    id: item.product_id,
    product_id: item.product_id,
    name: item.name,
    brand: item.brand ?? null,
    image: Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : '',
    price: Number(item.unit_price),
    line_total: Number(item.line_total),
    currency: 'INR',
    quantity: Number(item.quantity),
    stock: Number(item.stock),
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ itemCount: 0, totalQuantity: 0, subtotal: 0 });
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  const applyCartPayload = useCallback((payload) => {
    const mappedItems = Array.isArray(payload?.items)
      ? payload.items.map(mapBackendCartItem)
      : [];
    setItems(mappedItems);
    setSummary({
      itemCount: Number(payload?.summary?.itemCount) || mappedItems.length,
      totalQuantity: Number(payload?.summary?.totalQuantity) || 0,
      subtotal: Number(payload?.summary?.subtotal) || 0,
    });
    if (mappedItems.length === 0) {
      setAppliedCoupon(null);
    }
  }, []);

  const refreshCart = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setIsLoading(true);
      try {
        const { data } = await backendClient.get('/cart', {
          _skipAuthRedirect: silent,
        });
        applyCartPayload(data.data);
        setError('');
      } catch (err) {
        const normalized = normalizeBackendError(err);
        if (normalized.status === 401 && silent) {
          applyCartPayload({ items: [], summary: { itemCount: 0, totalQuantity: 0, subtotal: 0 } });
        } else {
          setError(normalized.message);
        }
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [applyCartPayload]
  );

  useEffect(() => {
    let active = true;
    backendClient
      .get('/cart', { _skipAuthRedirect: true })
      .then(({ data }) => {
        if (active) {
          applyCartPayload(data.data);
          setError('');
        }
      })
      .catch((err) => {
        if (!active) return;
        const normalized = normalizeBackendError(err);
        if (normalized.status === 401) {
          applyCartPayload({ items: [], summary: { itemCount: 0, totalQuantity: 0, subtotal: 0 } });
        } else {
          setError(normalized.message);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyCartPayload]);

  const addItem = useCallback(
    async (product, quantity = 1) => {
      if (!product?.id) return { ok: false, message: 'Invalid product' };
      setIsMutating(true);
      setError('');
      try {
        const payload = await addCartItemRequest({ productId: product.id, quantity });
        applyCartPayload(payload);
        toast.success(`Added ${product.name || 'item'} to cart.`);
        return { ok: true };
      } catch (err) {
        const normalized = normalizeBackendError(err);
        setError(normalized.message);
        toast.error(normalized.message);
        return { ok: false, message: normalized.message };
      } finally {
        setIsMutating(false);
      }
    },
    [applyCartPayload, toast]
  );

  const buyNowItem = useCallback(
    async (product, quantity = 1) => addItem(product, quantity),
    [addItem]
  );

  const updateQuantity = useCallback(
    async (itemKey, quantity) => {
      setIsMutating(true);
      setError('');
      try {
        const payload = await updateCartItemRequest({
          productId: Number(itemKey),
          quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
        });
        applyCartPayload(payload);
      } catch (err) {
        const normalized = normalizeBackendError(err);
        setError(normalized.message);
        toast.error(normalized.message);
      } finally {
        setIsMutating(false);
      }
    },
    [applyCartPayload, toast]
  );

  const removeItem = useCallback(
    async (itemKey) => {
      setIsMutating(true);
      setError('');
      try {
        const payload = await removeCartItemRequest(Number(itemKey));
        applyCartPayload(payload);
      } catch (err) {
        const normalized = normalizeBackendError(err);
        setError(normalized.message);
        toast.error(normalized.message);
      } finally {
        setIsMutating(false);
      }
    },
    [applyCartPayload, toast]
  );

  const clearCart = useCallback(async () => {
    setIsMutating(true);
    setError('');
    try {
      const payload = await clearCartRequest();
      applyCartPayload(payload);
      setAppliedCoupon(null);
    } catch (err) {
      const normalized = normalizeBackendError(err);
      setError(normalized.message);
    } finally {
      setIsMutating(false);
    }
  }, [applyCartPayload]);

  const applyCoupon = useCallback(async (code) => {
    const trimmed = String(code || '').trim().toUpperCase();
    if (!trimmed) {
      return { valid: false, error: 'Please enter a coupon code.' };
    }
    try {
      const data = await validateCouponRequest(trimmed);
      const couponObj = {
        ...data.coupon,
        discount_amount: Number(data.discount_amount) || 0,
        label:
          data.coupon.description ||
          (data.coupon.discount_type === 'percentage'
            ? `${data.coupon.discount_value}% off`
            : `₹${data.coupon.discount_value} off`),
      };
      setAppliedCoupon(couponObj);
      return { valid: true, coupon: couponObj };
    } catch (err) {
      const normalized = normalizeBackendError(err);
      return { valid: false, error: normalized.message };
    }
  }, []);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const totals = useMemo(() => {
    const subtotal = summary.subtotal;
    const discount = appliedCoupon ? Number(appliedCoupon.discount_amount) || 0 : 0;
    const deliveryFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : FLAT_DELIVERY_FEE;
    const total = Math.max(0, subtotal - discount) + deliveryFee;

    return {
      itemCount: summary.totalQuantity,
      subtotal,
      discount,
      deliveryFee,
      total,
    };
  }, [summary, appliedCoupon]);

  const clearError = useCallback(() => setError(''), []);

  const value = useMemo(
    () => ({
      items,
      cartCount: totals.itemCount,
      totals,
      appliedCoupon,
      isLoading,
      isMutating,
      error,
      clearError,
      refreshCart,
      addItem,
      buyNowItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
    }),
    [
      items,
      totals,
      appliedCoupon,
      isLoading,
      isMutating,
      error,
      clearError,
      refreshCart,
      addItem,
      buyNowItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
