import { Outlet } from 'react-router-dom';
import Header from '../Header';
import Footer from '../Footer';

/**
 * Shared application shell with skip link, header, main landmark, live region, and footer.
 */
export default function Layout() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header cartCount={0} />

      <main id="main-content" className="nova-main py-4 py-md-5" tabIndex={-1}>
        <div className="container">
          <Outlet />
        </div>
      </main>

      <div className="sr-only-live" aria-live="polite" aria-atomic="true" />

      <Footer />
    </>
  );
}
