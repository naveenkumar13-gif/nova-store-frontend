import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import './Header.css';

/**
 * Primary storefront header with brand identity, navigation, search, and cart link.
 */
export default function Header({ cartCount = 0 }) {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleToggle = () => {
    setIsNavOpen((prev) => !prev);
  };

  const closeNav = () => {
    setIsNavOpen(false);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    closeNav();
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header className="nova-header sticky-top">
      <nav className="navbar navbar-expand-lg navbar-dark py-3" aria-label="Main navigation">
        <div className="container">
          <Link className="nova-brand" to="/" onClick={closeNav}>
            <span className="nova-brand-mark" aria-hidden="true">
              N
            </span>
            <span>NOVA STORE</span>
          </Link>

          <button
            className="navbar-toggler nova-toggler"
            type="button"
            aria-controls="nova-primary-nav"
            aria-expanded={isNavOpen}
            aria-label="Toggle navigation"
            onClick={handleToggle}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div
            id="nova-primary-nav"
            className={`collapse navbar-collapse mt-3 mt-lg-0 ${isNavOpen ? 'show' : ''}`}
          >
            <ul className="navbar-nav me-auto mb-3 mb-lg-0 ms-lg-4 gap-lg-1">
              <li className="nav-item">
                <NavLink
                  to="/"
                  end
                  onClick={closeNav}
                  className={({ isActive }) =>
                    `nav-link nova-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/products"
                  onClick={closeNav}
                  className={({ isActive }) =>
                    `nav-link nova-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Products
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/login"
                  onClick={closeNav}
                  className={({ isActive }) =>
                    `nav-link nova-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Login
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/register"
                  onClick={closeNav}
                  className={({ isActive }) =>
                    `nav-link nova-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Register
                </NavLink>
              </li>
            </ul>

            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 gap-lg-3">
              <form
                className="nova-search-form d-flex gap-2"
                role="search"
                onSubmit={handleSearchSubmit}
              >
                <label htmlFor="header-search" className="visually-hidden">
                  Search electronics
                </label>
                <input
                  id="header-search"
                  type="search"
                  className="form-control form-control-sm nova-search-input"
                  placeholder="Search electronics..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                <button type="submit" className="btn btn-sm nova-search-btn">
                  Search
                </button>
              </form>

              <Link
                to="/cart"
                className="nova-cart-btn justify-content-center"
                onClick={closeNav}
                aria-label={`Shopping cart with ${cartCount} items`}
              >
                <span>Cart</span>
                <span className="nova-cart-badge">{cartCount}</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
