import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartIcon, NovaBrandIcon, UserIcon } from '../Icons';
import SearchBar from '../SearchBar';
import Navigation from '../Navigation';
import './Header.css';

/**
 * Storefront header matching the two-row NOVA STORE reference layout:
 * Row 1: Brand logo, wide search bar with blue search button, Login, and Cart badge.
 * Row 2: Categories button + primary navigation links.
 */
export default function Header({ cartCount = 0 }) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header className="nova-header sticky-top">
      <div className="container py-2 py-md-3">
        <div className="row align-items-center g-2 g-md-3">
          <div className="col-6 col-md-auto">
            <Link className="nova-brand" to="/">
              <span className="nova-brand-icon">
                <NovaBrandIcon size={28} />
              </span>
              <span>NOVA STORE</span>
            </Link>
          </div>

          <div className="col-6 col-md-auto order-md-3 ms-md-auto d-flex align-items-center justify-content-end gap-3">
            <Link to="/login" className="nova-header-action">
              <UserIcon size={19} />
              <span>Login</span>
            </Link>

            <Link
              to="/cart"
              className="nova-cart-link"
              aria-label={`Shopping cart (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
            >
              <CartIcon size={21} />
              {cartCount > 0 && (
                <span className="nova-cart-count-badge">{cartCount}</span>
              )}
            </Link>
          </div>

          <div className="col-12 col-md order-md-2 d-flex justify-content-md-center">
            <SearchBar
              variant="header"
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearchSubmit}
              placeholder="Search for products, brands and more..."
            />
          </div>
        </div>
      </div>

      <Navigation />
    </header>
  );
}
