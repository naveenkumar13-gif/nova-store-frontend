import { Link } from 'react-router-dom';

/**
 * Shopping cart page shell (Phase 1). Cart context & persistence arrive in Phase 3.
 */
export default function CartPage() {
  return (
    <section aria-labelledby="cart-heading" className="bg-white border rounded-3 p-4 shadow-sm">
      <h1 id="cart-heading" className="h3 fw-bold mb-2">
        Shopping Cart
      </h1>
      <p className="text-secondary mb-3">
        Your cart is currently empty. Persistent cart state and quantity controls will be added in
        Phase 3.
      </p>
      <div className="d-flex gap-2">
        <Link to="/products" className="btn btn-nova-primary btn-sm">
          Continue Shopping
        </Link>
        <Link to="/checkout" className="btn btn-nova-outline btn-sm">
          Checkout
        </Link>
      </div>
    </section>
  );
}
