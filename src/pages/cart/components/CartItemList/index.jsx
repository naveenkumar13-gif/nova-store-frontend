import CartItem from '../CartItem';

/**
 * Container card rendering all items currently in the shopping cart.
 */
export default function CartItemList({ items, onUpdateQuantity, onRemove }) {
  return (
    <div className="nova-cart-card">
      {items.map((item) => (
        <CartItem
          key={item.itemKey}
          item={item}
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
