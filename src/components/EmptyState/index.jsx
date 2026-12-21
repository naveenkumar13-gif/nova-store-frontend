/**
 * Reusable empty state for no-results or empty views.
 */
export default function EmptyState({
  title = 'No products found',
  message = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
  children,
}) {
  return (
    <div className="card text-center shadow-sm mx-auto" style={{ maxWidth: '560px' }}>
      <div className="card-body p-4 p-md-5">
        <h2 className="card-title h5 fw-bold mb-2">{title}</h2>
        <p className="card-text text-secondary small mb-3">{message}</p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          {onAction && actionLabel && (
            <button type="button" className="btn btn-nova-primary btn-sm" onClick={onAction}>
              {actionLabel}
            </button>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
