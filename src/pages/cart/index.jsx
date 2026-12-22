import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { usePageMeta } from '../../hooks/usePageMeta';
import { ArrowRightIcon, CartIcon } from '../../components/Icons';
import EmptyState from '../../components/EmptyState';
import CartItemList from './components/CartItemList';
import CouponForm from './components/CouponForm';
import OrderSummary from './components/OrderSummary';
import CheckoutNotice from './components/CheckoutNotice';
import './Cart.css';

/**
 * Shopping Cart page matching the NOVA STORE reference design:
 * Breadcrumb, My Cart item list, Coupon form, Order Summary, Checkout CTA, and Security notice.
 */
export default function CartPage() {
  usePageMeta({
    title: 'My Cart — NOVA STORE',
    description: 'Review items in your NOVA STORE shopping cart, apply coupons, and proceed to checkout.',
  });
  const location = useLocation();
  const checkoutNotice = location.state?.checkoutNotice || '';
  const {
    items,
    cartCount,
    totals,
    appliedCoupon,
    isLoading,
    error,
    clearError,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const itemCountLabel = cartCount === 1 ? '1 Item' : `${cartCount} Items`;
  const primaryCurrency = items[0]?.currency || 'INR';

  return (
    <div className="d-flex flex-column gap-3">
      <nav aria-label="Breadcrumb" className="nova-cart-breadcrumb">
        <Link to="/">Home</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <span className="fw-semibold text-dark">Cart</span>
      </nav>

      <h1 className="nova-cart-title">
        My Cart <span className="nova-cart-count">({itemCountLabel})</span>
      </h1>

      {checkoutNotice && (
        <div className="alert alert-info py-2 px-3 small mb-0" role="status">
          {checkoutNotice}
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-2 px-3 small mb-0 d-flex justify-content-between align-items-center" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-close btn-sm" aria-label="Dismiss" onClick={clearError} />
        </div>
      )}

      {isLoading ? (
        <div className="py-4 text-center text-secondary small" role="status">
          <div className="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true" />
          Loading your cart...
        </div>
      ) : items.length === 0 ? (
        <div className="py-3">
          <EmptyState
            icon={<CartIcon size={32} />}
            title="Your cart is empty"
            message="Looks like you haven't added any electronics to your cart yet. Explore our catalog to find your next favorite device."
          >
            <Link to="/products" className="btn btn-nova-primary px-4 py-2 fw-semibold">
              Continue Shopping
            </Link>
          </EmptyState>
        </div>
      ) : (
        <div className="row g-4 align-items-start mt-1">
          <div className="col-12 col-lg-8 d-flex flex-column gap-3">
            <CartItemList
              items={items}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />

            <CouponForm
              appliedCoupon={appliedCoupon}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={removeCoupon}
            />
          </div>

          <div className="col-12 col-lg-4 d-flex flex-column gap-3">
            <OrderSummary totals={totals} currency={primaryCurrency} />

            <Link to="/checkout" className="btn nova-checkout-cta">
              <span>Proceed to Checkout</span>
              <ArrowRightIcon size={18} />
            </Link>

            <CheckoutNotice />
          </div>
        </div>
      )}
    </div>
  );
}
