import ProductGrid from '../ProductGrid';
import './LoadingState.css';

/**
 * Layout-sized loading skeletons for product grids and detail views.
 */
export default function LoadingState({
  variant = 'grid',
  count = 8,
  columnsClass = 'row-cols-1 row-cols-sm-2 row-cols-lg-4',
  showAddToCart = false,
  label = 'Loading products...',
}) {
  if (variant === 'detail') {
    return (
      <div className="bg-white border rounded-3 p-4 shadow-sm" role="status" aria-label={label}>
        <span className="visually-hidden">{label}</span>
        <div className="row g-4">
          <div className="col-12 col-md-6">
            <div className="nova-skeleton-block nova-skeleton-thumb rounded-3" />
          </div>
          <div className="col-12 col-md-6 d-flex flex-column gap-3">
            <div className="nova-skeleton-block" style={{ height: '1.25rem', width: '35%' }} />
            <div className="nova-skeleton-block" style={{ height: '2.25rem', width: '80%' }} />
            <div className="nova-skeleton-block" style={{ height: '1.75rem', width: '30%' }} />
            <div className="nova-skeleton-block" style={{ height: '5rem', width: '100%' }} />
            <div className="nova-skeleton-block" style={{ height: '2.75rem', width: '50%' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <ProductGrid
      isLoading
      skeletonCount={count}
      columnsClass={columnsClass}
      showAddToCart={showAddToCart}
      loadingLabel={label}
    />
  );
}
