/**
 * Reusable error state with concise message and optional retry action.
 */
export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while fetching products. Please try again.',
  onRetry,
  actionLabel = 'Retry',
  children,
}) {
  return (
    <div
      className="card border-danger-subtle text-center shadow-sm mx-auto"
      style={{ maxWidth: '560px' }}
      role="alert"
    >
      <div className="card-body p-4">
        <h2 className="card-title h5 fw-bold text-danger mb-2">{title}</h2>
        <p className="card-text text-secondary small mb-3">{message}</p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          {onRetry && (
            <button type="button" className="btn btn-nova-primary btn-sm" onClick={onRetry}>
              {actionLabel}
            </button>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
