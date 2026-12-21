import { useCallback, useMemo, useReducer } from 'react';
import { CartContext } from './cartContextInstance';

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
      if (!product || availableStock <= 0) {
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
          image: variant?.image || product.thumbnail,
          price: variant?.price ?? product.price,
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
      if (!product || availableStock <= 0) {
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
          image: variant?.image || product.thumbnail,
          price: variant?.price ?? product.price,
          currency: product.currency || 'INR',
          color: variant?.color || null,
          storage: variant?.storage || null,
          quantity: qty,
          stock: availableStock,
        },
      ];
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const addItem = useCallback((product, quantity = 1, variant = null) => {
    dispatch({ type: 'ADD_ITEM', product, quantity, variant });
  }, []);

  const buyNowItem = useCallback((product, quantity = 1, variant = null) => {
    dispatch({ type: 'BUY_NOW', product, quantity, variant });
  }, []);

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      cartCount,
      addItem,
      buyNowItem,
    }),
    [items, cartCount, addItem, buyNowItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
