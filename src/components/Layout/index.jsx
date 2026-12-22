import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../../hooks/useCart';
import Header from '../Header';
import Footer from '../Footer';
import ToastContainer from '../ToastContainer';

/**
 * Shared application shell with skip link, header, main landmark, toast stack, and footer.
 */
export default function Layout() {
  const { cartCount } = useCart();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header cartCount={cartCount} />

      <ToastContainer />

      <main id="main-content" className="nova-main py-4 py-md-5" tabIndex={-1}>
        <div className="container">
          <motion.div
            key={location.pathname}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </div>
      </main>

      <div className="sr-only-live" aria-live="polite" aria-atomic="true" />

      <Footer />
    </>
  );
}
