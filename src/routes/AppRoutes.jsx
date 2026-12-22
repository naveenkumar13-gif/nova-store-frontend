import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout';
import LoadingState from '../components/LoadingState';
import HomePage from '../pages/home';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';

const ProductsPage = lazy(() => import('../pages/products'));
const ProductDetailsPage = lazy(() => import('../pages/product-details'));
const CartPage = lazy(() => import('../pages/cart'));
const CheckoutPage = lazy(() => import('../pages/checkout'));
const LoginPage = lazy(() => import('../pages/login'));
const RegisterPage = lazy(() => import('../pages/register'));
const AuthPage = lazy(() => import('../pages/auth'));
const OrdersPage = lazy(() => import('../pages/orders'));
const NotFoundPage = lazy(() => import('../pages/not-found'));

function RouteFallback() {
  return (
    <div className="py-4 text-center text-secondary small" role="status" aria-live="polite">
      <div className="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true" />
      Loading page...
    </div>
  );
}

/**
 * Central route configuration for NOVA STORE with public, public-only, and protected routes.
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public routes */}
          <Route index element={<HomePage />} />
          <Route
            path="products"
            element={
              <Suspense fallback={<LoadingState count={6} columnsClass="row-cols-1 row-cols-sm-2 row-cols-md-3" label="Loading shop..." />}>
                <ProductsPage />
              </Suspense>
            }
          />
          <Route
            path="products/:id"
            element={
              <Suspense fallback={<LoadingState variant="detail" label="Loading product details..." />}>
                <ProductDetailsPage />
              </Suspense>
            }
          />

          {/* Public-only routes (redirect authenticated users to /) */}
          <Route element={<PublicOnlyRoute />}>
            <Route
              path="login"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <LoginPage />
                </Suspense>
              }
            />
            <Route
              path="register"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <RegisterPage />
                </Suspense>
              }
            />
          </Route>

          {/* Protected routes (redirect unauthenticated users to /login?returnUrl=...) */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="cart"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <CartPage />
                </Suspense>
              }
            />
            <Route
              path="checkout"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <CheckoutPage />
                </Suspense>
              }
            />
            <Route
              path="account"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <AuthPage />
                </Suspense>
              }
            />
            <Route
              path="orders"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <OrdersPage />
                </Suspense>
              }
            />
          </Route>

          <Route
            path="*"
            element={
              <Suspense fallback={<RouteFallback />}>
                <NotFoundPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
