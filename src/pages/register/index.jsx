import { Link } from 'react-router-dom';

/**
 * Registration page shell (Phase 1). Accessible form validation arrives in Phase 3.
 */
export default function RegisterPage() {
  return (
    <section
      aria-labelledby="register-heading"
      className="bg-white border rounded-3 p-4 shadow-sm mx-auto"
      style={{ maxWidth: '480px' }}
    >
      <h1 id="register-heading" className="h3 fw-bold mb-2">
        Create Account
      </h1>
      <p className="text-secondary mb-3">
        This route is configured for Phase 1. Demo registration form and password guidance will be
        implemented in Phase 3.
      </p>
      <div className="d-flex justify-content-between align-items-center">
        <Link to="/login" className="small fw-semibold">
          Already have an account? Sign In
        </Link>
        <Link to="/" className="btn btn-nova-outline btn-sm">
          Home
        </Link>
      </div>
    </section>
  );
}
