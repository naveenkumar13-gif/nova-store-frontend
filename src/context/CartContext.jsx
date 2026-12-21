import { useCallback, useMemo, useReducer } from 'react';
import { CartContext } from './cartContextInstance';

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const product = action.payload;
      if (!product || product.stock <= 0) {
        return state;
      }
      const qty = Math.max(1, Number(action.quantity) || 1);
      const existing = state.find((item) => item.id === product.id);
      if (existing) {
        return state.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) }
            : item
        );
      }
      return [
        ...state,
        {
          id: product.id,
          name: product.name,
          image: product.thumbnail,
          price: product.price,
          currency: product.currency || 'INR',
          quantity: Math.min(product.stock, qty),
          stock: product.stock,
        },
      ];
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const addItem = useCallback((product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: product, quantity });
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
    }),
    [items, cartCount, addItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
