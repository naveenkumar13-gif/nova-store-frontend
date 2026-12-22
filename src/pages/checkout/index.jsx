import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';
import { usePageMeta } from '../../hooks/usePageMeta';
import { createBackendOrder } from '../../services/checkoutService';
import { normalizeBackendError } from '../../services/httpClient';
import CheckoutStepper from './components/CheckoutStepper';
import ShippingForm from './components/ShippingForm';
import PaymentMethod from './components/PaymentMethod';
import OrderReview from './components/OrderReview';
import OrderSummary from './components/OrderSummary';
import OrderConfirmation from './components/OrderConfirmation';
import './Checkout.css';

const INITIAL_SHIPPING = {
  fullName: '',
  email: '',
  phone: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'IN',
};

/**
 * Three-step Checkout page (Shipping -> Payment -> Review -> Demo Confirmation).
 */
export default function CheckoutPage() {
  usePageMeta({
    title: 'Checkout — NOVA STORE',
    description: 'Complete shipping details, select a payment method, and review your NOVA STORE order.',
  });
  const { items, totals, appliedCoupon, refreshCart } = useCart();
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState(1);
  const [shipping, setShipping] = useState(INITIAL_SHIPPING);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (items.length === 0 && !confirmedOrder) {
    return (
      <Navigate
        to="/cart"
        replace
        state={{
          checkoutNotice: 'Your cart is empty. Please add items before proceeding to checkout.',
        }}
      />
    );
  }

  const handlePlaceOrder = async () => {
    if (isSubmitting || items.length === 0) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const order = await createBackendOrder({
        shipping,
        paymentMethod,
        appliedCoupon,
      });
      setConfirmedOrder(order);
      await refreshCart({ silent: true });
      toast.success(`Order ${order.order_number} placed successfully!`);
    } catch (err) {
      const normalized = normalizeBackendError(err);
      setSubmitError(normalized.message);
      toast.error(normalized.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="d-flex flex-column gap-3 py-2">
        <nav aria-label="Breadcrumb" className="nova-checkout-breadcrumb">
          <Link to="/">Home</Link>
          <span className="mx-2" aria-hidden="true">
            &rsaquo;
          </span>
          <Link to="/cart">Cart</Link>
          <span className="mx-2" aria-hidden="true">
            &rsaquo;
          </span>
          <span className="fw-semibold text-dark">Order Confirmed</span>
        </nav>

        <OrderConfirmation order={confirmedOrder} />
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      <nav aria-label="Breadcrumb" className="nova-checkout-breadcrumb">
        <Link to="/">Home</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <Link to="/cart">Cart</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <span className="fw-semibold text-dark">Checkout</span>
      </nav>

      <h1 className="nova-checkout-title">Checkout</h1>

      {submitError && (
        <div className="alert alert-danger py-2 px-3 small mb-0" role="alert">
          {submitError}
        </div>
      )}

      <CheckoutStepper currentStep={step} />

      <div className="nova-checkout-grid mt-1">
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {step === 1 && (
                <ShippingForm
                  values={shipping}
                  onChange={setShipping}
                  onNext={() => setStep(2)}
                />
              )}

              {step === 2 && (
                <PaymentMethod
                  selectedMethod={paymentMethod}
                  onSelectMethod={setPaymentMethod}
                  onBack={() => setStep(1)}
                  onNext={() => setStep(3)}
                />
              )}

              {step === 3 && (
                <OrderReview
                  shipping={shipping}
                  paymentMethod={paymentMethod}
                  items={items}
                  totals={totals}
                  isSubmitting={isSubmitting}
                  onEditShipping={() => setStep(1)}
                  onEditPayment={() => setStep(2)}
                  onBack={() => setStep(2)}
                  onPlaceOrder={handlePlaceOrder}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <OrderSummary items={items} totals={totals} appliedCoupon={appliedCoupon} />
      </div>
    </div>
  );
}
