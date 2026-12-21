import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { CartContext } from './cartContextInstance';
import { calculateCartTotals, validateCoupon } from '../utils/cartCalculations';

const CART_STORAGE_KEY = 'nova_store_cart_v1';

function loadPersistedCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildCartItemKey(product, variant) {
  const color = variant?.color || '';
  const storage = variant?.storage || '';
  return `${product.id}::${color}::${storage}`;
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity, variant } = action;
      const availableStock = variant?.stock ?? product?.stock ?? 0;
      const unitPrice = variant?.price ?? product?.price;
      if (!product || availableStock <= 0 || typeof unitPrice !== 'number') {
        return state;
      }
      const qty = Math.max(1, Number(quantity) || 1);
      const itemKey = buildCartItemKey(product, variant);
      const existing = state.find((item) => item.itemKey === itemKey);
      if (existing) {
        return state.map((item) =>
          item.itemKey === itemKey
            ? { ...item, quantity: Math.min(availableStock, item.quantity + qty) }
            : item
        );
      }
      return [
        ...state,
        {
          itemKey,
          id: product.id,
          name: product.name,
          brand: product.brand || null,
          image: variant?.image || product.thumbnail,
          price: unitPrice,
          currency: product.currency || 'INR',
          color: variant?.color || null,
          storage: variant?.storage || null,
          quantity: Math.min(availableStock, qty),
          stock: availableStock,
        },
      ];
    }
    case 'BUY_NOW': {
      const { product, quantity, variant } = action;
      const availableStock = variant?.stock ?? product?.stock ?? 0;
      const unitPrice = variant?.price ?? product?.price;
      if (!product || availableStock <= 0 || typeof unitPrice !== 'number') {
        return state;
      }
      const qty = Math.max(1, Math.min(availableStock, Number(quantity) || 1));
      const itemKey = buildCartItemKey(product, variant);
      const existing = state.find((item) => item.itemKey === itemKey);
      if (existing) {
        return state.map((item) =>
          item.itemKey === itemKey ? { ...item, quantity: qty } : item
        );
      }
      return [
        ...state,
        {
          itemKey,
          id: product.id,
          name: product.name,
          brand: product.brand || null,
          image: variant?.image || product.thumbnail,
          price: unitPrice,
          currency: product.currency || 'INR',
          color: variant?.color || null,
          storage: variant?.storage || null,
          quantity: qty,
          stock: availableStock,
        },
      ];
    }
    case 'UPDATE_QUANTITY': {
      const { itemKey, quantity } = action;
      return state.map((item) => {
        if (item.itemKey !== itemKey) return item;
        const maxStock = item.stock > 0 ? item.stock : 99;
        const nextQty = Math.max(1, Math.min(maxStock, Math.floor(Number(quantity) || 1)));
        return { ...item, quantity: nextQty };
      });
    }
    case 'REMOVE_ITEM': {
      return state.filter((item) => item.itemKey !== action.itemKey);
    }
    case 'CLEAR_CART': {
      return [];
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadPersistedCart);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1, variant = null) => {
    dispatch({ type: 'ADD_ITEM', product, quantity, variant });
  }, []);

  const buyNowItem = useCallback((product, quantity = 1, variant = null) => {
    dispatch({ type: 'BUY_NOW', product, quantity, variant });
  }, []);

  const updateQuantity = useCallback((itemKey, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', itemKey, quantity });
  }, []);

  const removeItem = useCallback((itemKey) => {
    dispatch({ type: 'REMOVE_ITEM', itemKey });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
    setAppliedCoupon(null);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items, appliedCoupon), [items, appliedCoupon]);

  const applyCoupon = useCallback(
    (code) => {
      const result = validateCoupon(code, totals.subtotal);
      if (result.valid) {
        setAppliedCoupon(result.coupon);
      }
      return result;
    },
    [totals.subtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const value = useMemo(
    () => ({
      items,
      cartCount: totals.itemCount,
      totals,
      appliedCoupon,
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
