import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <WishlistProvider>
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </WishlistProvider>
  );
}
