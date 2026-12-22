import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NovaBrandIcon } from '../Icons';
import { useToast } from '../../hooks/useToast';
import './Footer.css';

const STORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Categories', to: '/products' },
  { label: 'Deals', to: '/products?sort=price-asc' },
  { label: 'New Arrivals', to: '/products?sort=rating-desc' },
  { label: 'Brands', to: '/products?q=Apple' },
];

const SUPPORT_LINKS = [
  {
    label: 'Contact Us',
    message: 'Need help? Reach NOVA STORE support at support@novastore.example.',
  },
  {
    label: 'Shipping Information',
    message: 'Standard shipping takes 2-4 business days across India.',
  },
  {
    label: 'Returns and Refunds',
    message: 'Eligible electronics can be returned within 7 days of delivery.',
  },
  {
    label: 'Warranty',
    message: 'All products include official manufacturer warranty coverage.',
  },
  {
    label: 'Help Center',
    message: 'Visit your Account or My Orders page to track deliveries and invoices.',
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Shared storefront footer with brand details, navigation columns, newsletter, and legal bar.
 */
export default function Footer() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState('');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInfoAction = (message) => {
    toast.info(message);
  };

  const handleNewsletterSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setNewsletterSuccess('');
      setNewsletterError('Please enter your email address.');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      setNewsletterSuccess('');
      setNewsletterError('Please enter a valid email address.');
      return;
    }

    setNewsletterError('');
    setNewsletterSuccess('Thanks for subscribing! You will receive our latest tech deals.');
    setEmail('');
    toast.success('Subscribed to NOVA STORE updates.');
  };

  return (
    <footer className="nova-footer py-5 mt-auto">
      <div className="container">
        <div className="nova-footer-grid">
          <section aria-label="Brand information">
            <Link to="/" className="nova-footer-brand-link mb-3" onClick={scrollToTop}>
              <span className="nova-footer-brand-mark" aria-hidden="true">
                <NovaBrandIcon size={18} />
              </span>
              <span className="fw-bold fs-5 tracking-tight">NOVA STORE</span>
            </Link>
            <p className="nova-footer-description mb-3">
              Your trusted destination for modern electronics and accessories.
            </p>
            <div className="nova-footer-socials" role="group" aria-label="Social media">
              <button
                type="button"
                className="nova-footer-social-btn"
                aria-label="NOVA STORE on Facebook"
                onClick={() => handleInfoAction('NOVA STORE Facebook updates coming soon.')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2V11H7.5v3h2.7v8h3.3z" />
                </svg>
              </button>
              <button
                type="button"
                className="nova-footer-social-btn"
                aria-label="NOVA STORE on X"
                onClick={() => handleInfoAction('NOVA STORE X updates coming soon.')}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>
              <button
                type="button"
                className="nova-footer-social-btn"
                aria-label="NOVA STORE on Instagram"
                onClick={() => handleInfoAction('NOVA STORE Instagram updates coming soon.')}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </button>
              <button
                type="button"
                className="nova-footer-social-btn"
                aria-label="NOVA STORE on YouTube"
                onClick={() => handleInfoAction('NOVA STORE YouTube channel coming soon.')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
              </button>
            </div>
          </section>

          <nav aria-label="Store">
            <h2 className="nova-footer-heading">Store</h2>
            <ul className="nova-footer-list">
              {STORE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="nova-footer-link" onClick={scrollToTop}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-label="Customer Support">
            <h2 className="nova-footer-heading">Customer Support</h2>
            <ul className="nova-footer-list">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    className="nova-footer-link"
                    onClick={() => handleInfoAction(item.message)}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Newsletter subscription">
            <h2 className="nova-footer-heading">Stay in the loop</h2>
            <p className="nova-footer-newsletter-copy">
              Get updates on new arrivals, exclusive deals, and tech launches.
            </p>
            <form className="nova-footer-newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
              <input
                type="email"
                className="nova-footer-newsletter-input"
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (newsletterError) setNewsletterError('');
                  if (newsletterSuccess) setNewsletterSuccess('');
                }}
              />
              <button type="submit" className="nova-footer-newsletter-btn">
                Subscribe
              </button>
            </form>
            {newsletterError && (
              <p className="nova-footer-feedback nova-footer-feedback--error" role="alert">
                {newsletterError}
              </p>
            )}
            {newsletterSuccess && (
              <p className="nova-footer-feedback nova-footer-feedback--success" role="status">
                {newsletterSuccess}
              </p>
            )}
          </section>
        </div>

        <hr className="nova-footer-divider" />

        <div className="nova-footer-bottom">
          <span>&copy; 2026 NOVA STORE</span>
          <div className="nova-footer-legal-links">
            <button
              type="button"
              className="nova-footer-link"
              onClick={() =>
                handleInfoAction(
                  'Privacy Policy: NOVA STORE uses secure HTTP-only cookies only for session authentication.'
                )
              }
            >
              Privacy Policy
            </button>
            <button
              type="button"
              className="nova-footer-link"
              onClick={() =>
                handleInfoAction(
                  'Terms of Service: Orders are subject to stock availability and standard store policies.'
                )
              }
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
