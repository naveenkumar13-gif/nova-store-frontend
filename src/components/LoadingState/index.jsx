import ProductGrid from '../ProductGrid';
import './LoadingState.css';

/**
 * Layout-sized loading skeletons for product grids and two-column detail views.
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
      <div className="bg-white border rounded-3 p-3 p-md-4 shadow-sm" role="status" aria-label={label}>
        <span className="visually-hidden">{label}</span>
        <div className="row g-4">
          <div className="col-12 col-lg-6">
            <div className="d-flex flex-column-reverse flex-md-row gap-3">
              <div className="d-flex flex-row flex-md-column gap-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="nova-skeleton-block"
                    style={{ width: '68px', height: '68px' }}
                  />
                ))}
              </div>
              <div className="nova-skeleton-block flex-grow-1" style={{ aspectRatio: '4 / 3.6' }} />
            </div>
            <div className="nova-skeleton-block mt-4" style={{ height: '2.25rem', width: '75%' }} />
            <div className="nova-skeleton-block mt-3" style={{ height: '4.5rem', width: '100%' }} />
          </div>

          <div className="col-12 col-lg-6 d-flex flex-column gap-3">
            <div className="nova-skeleton-block" style={{ height: '2rem', width: '65%' }} />
            <div className="nova-skeleton-block" style={{ height: '1.25rem', width: '40%' }} />
            <div className="nova-skeleton-block" style={{ height: '2.25rem', width: '55%' }} />
            <div className="nova-skeleton-block" style={{ height: '6.5rem', width: '90%' }} />
            <div className="nova-skeleton-block" style={{ height: '2.5rem', width: '45%' }} />
            <div className="nova-skeleton-block" style={{ height: '2.5rem', width: '60%' }} />
            <div className="d-flex gap-3 mt-2">
              <div className="nova-skeleton-block" style={{ height: '44px', width: '170px' }} />
              <div className="nova-skeleton-block" style={{ height: '44px', width: '140px' }} />
            </div>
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
