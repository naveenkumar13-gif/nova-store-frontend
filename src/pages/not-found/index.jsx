import { Link } from 'react-router-dom';

/**
 * Lightweight fallback for unknown routes.
 */
export default function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="bg-white border rounded-3 p-4 p-md-5 text-center shadow-sm mx-auto"
      style={{ maxWidth: '560px' }}
    >
      <p className="text-primary fw-bold small text-uppercase mb-1">404</p>
      <h1 id="not-found-heading" className="h3 fw-bold mb-2">
        Page Not Found
      </h1>
      <p className="text-secondary mb-4">
        The page you requested does not exist or may have moved.
      </p>
      <div className="d-flex justify-content-center gap-2">
        <Link to="/" className="btn btn-nova-primary">
          Go to Home
        </Link>
        <Link to="/products" className="btn btn-nova-outline">
          Browse Products
        </Link>
      </div>
    </section>
  );
}
