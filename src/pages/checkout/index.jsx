import { Link } from 'react-router-dom';

/**
 * Checkout page shell (Phase 1). Form validation & demo confirmation arrive in Phase 3.
 */
export default function CheckoutPage() {
  return (
    <section aria-labelledby="checkout-heading" className="bg-white border rounded-3 p-4 shadow-sm">
      <h1 id="checkout-heading" className="h3 fw-bold mb-2">
        Checkout
      </h1>
      <p className="text-secondary mb-3">
        This route is configured for Phase 1. Shipping form validation, order summary, and local
        demo confirmation will be implemented in Phase 3.
      </p>
      <Link to="/cart" className="btn btn-nova-outline btn-sm">
        &larr; Return to Cart
      </Link>
    </section>
  );
}
