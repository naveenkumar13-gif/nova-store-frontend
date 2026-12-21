import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout';
import HomePage from '../pages/home';
import ProductsPage from '../pages/products';
import ProductDetailsPage from '../pages/product-details';
import CartPage from '../pages/cart';
import CheckoutPage from '../pages/checkout';
import LoginPage from '../pages/login';
import RegisterPage from '../pages/register';
import NotFoundPage from '../pages/not-found';

/**
 * Central route configuration for NOVA STORE.
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductDetailsPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
