import { Link } from 'react-router-dom';
import './Footer.css';

/**
 * Shared storefront footer with navigation links and demo notice.
 */
export default function Footer() {
  return (
    <footer className="nova-footer py-4 py-md-5 mt-auto">
      <div className="container">
        <div className="row gy-4">
          <div className="col-12 col-md-5">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="nova-footer-brand-mark" aria-hidden="true">
                N
              </span>
              <span className="fw-bold text-white fs-5">NOVA STORE</span>
            </div>
            <p className="small mb-0 text-white-50">
              Curated electronics storefront demo built with React, Vite, Bootstrap 5, and React
              Router.
            </p>
          </div>

          <div className="col-6 col-md-3">
            <h2 className="h6 text-white fw-semibold mb-2">Storefront</h2>
            <ul className="list-unstyled small d-flex flex-column gap-1 mb-0">
              <li>
                <Link to="/" className="nova-footer-link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="nova-footer-link">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="nova-footer-link">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="nova-footer-link">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-md-4">
            <h2 className="h6 text-white fw-semibold mb-2">Account</h2>
            <ul className="list-unstyled small d-flex flex-column gap-1 mb-0">
              <li>
                <Link to="/login" className="nova-footer-link">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="nova-footer-link">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-light border-opacity-25 my-4" />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 small text-white-50">
          <span>&copy; {new Date().getFullYear()} NOVA STORE. Frontend Demo.</span>
          <span>Blue-and-white storefront shell &bull; Phase 1</span>
        </div>
      </div>
    </footer>
  );
}
