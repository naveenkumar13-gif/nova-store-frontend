import { useEffect, useRef, useState, useTransition } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CategoriesMenuIcon } from '../Icons';
import './Navigation.css';

const CATEGORY_LINKS = [
  { label: 'Mobiles', to: '/products?category=smartphones' },
  { label: 'Laptops', to: '/products?category=laptops' },
  { label: 'Audio', to: '/products?category=audio' },
  { label: 'Wearables', to: '/products?category=wearables' },
  { label: 'Accessories', to: '/products?category=mobile-accessories' },
  { label: 'Home Tech', to: '/products?category=tablets' },
];

const NAV_ITEMS = [
  { key: 'home', label: 'Home', to: '/' },
  { key: 'shop', label: 'Shop', to: '/products' },
  { key: 'deals', label: 'Deals', to: '/products?sort=price-asc' },
  { key: 'new-arrivals', label: 'New Arrivals', to: '/products?sort=rating-desc' },
  { key: 'brands', label: 'Brands', to: '/products?q=Apple' },
];

/**
 * Secondary navigation row with Categories dropdown button and primary storefront links.
 */
export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleTransitionNavigate = (event, to) => {
    event.preventDefault();
    setIsMenuOpen(false);
    startTransition(() => {
      navigate(to);
    });
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const getActiveKey = () => {
    if (location.pathname === '/') {
      return 'home';
    }
    if (location.pathname.startsWith('/products')) {
      const params = new URLSearchParams(location.search);
      const sort = params.get('sort');
      const q = params.get('q');
      if (sort === 'price-asc') return 'deals';
      if (sort === 'rating-desc') return 'new-arrivals';
      if (q === 'Apple') return 'brands';
      return 'shop';
    }
    return '';
  };

  const activeKey = getActiveKey();

  return (
    <nav className="nova-subnav" aria-label="Main navigation">
      <div className="container py-2 d-flex flex-wrap align-items-center gap-3 gap-md-4">
        <div className="position-relative" ref={menuRef}>
          <button
            type="button"
            className="btn nova-categories-btn"
            aria-expanded={isMenuOpen}
            aria-haspopup="true"
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <CategoriesMenuIcon size={16} />
            <span>Categories</span>
          </button>

          {isMenuOpen && (
            <div className="nova-categories-dropdown" role="menu">
              <Link
                to="/products"
                className="nova-categories-item fw-semibold border-bottom"
                role="menuitem"
                onClick={(e) => handleTransitionNavigate(e, '/products')}
              >
                All Electronics
              </Link>
              {CATEGORY_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="nova-categories-item"
                  role="menuitem"
                  onClick={(e) => handleTransitionNavigate(e, item.to)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <ul className="nova-subnav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.key}>
              <Link
                to={item.to}
                className={`nova-subnav-link ${activeKey === item.key ? 'is-active' : ''}`}
                onClick={(e) => handleTransitionNavigate(e, item.to)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {isPending && (
        <div className="nova-nav-loader" role="status" aria-label="Loading page..." />
      )}
    </nav>
  );
}
