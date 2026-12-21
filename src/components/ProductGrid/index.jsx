import ProductCard from '../ProductCard';
import ProductCardSkeleton from '../ProductCardSkeleton';

/**
 * Responsive Bootstrap grid rendering either ProductCardSkeletons while loading
 * or normalized ProductCards once loaded, guaranteeing identical column counts.
 */
export default function ProductGrid({
  products = [],
  isLoading = false,
  skeletonCount = 6,
  loadingLabel = 'Loading products...',
  columnsClass = 'row-cols-1 row-cols-sm-2 row-cols-lg-4',
  showAddToCart = false,
}) {
  if (isLoading) {
    return (
      <div
        className={`row ${columnsClass} g-3`}
        role="status"
        aria-label={loadingLabel}
      >
        <span className="visually-hidden">{loadingLabel}</span>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div className="col" key={index}>
            <ProductCardSkeleton showAddToCart={showAddToCart} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`row ${columnsClass} g-3`}>
      {products.map((product) => (
        <div className="col" key={product.id}>
          <ProductCard product={product} showAddToCart={showAddToCart} />
        </div>
      ))}
    </div>
  );
}
