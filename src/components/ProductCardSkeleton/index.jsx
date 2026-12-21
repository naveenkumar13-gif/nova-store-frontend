import '../ProductCard/ProductCard.css';
import './ProductCardSkeleton.css';

/**
 * Skeleton placeholder card matching ProductCard's exact dimensions, padding,
 * image aspect ratio, and optional Add to Cart button height.
 */
export default function ProductCardSkeleton({ showAddToCart = false }) {
  return (
    <div className="card nova-product-card h-100" aria-hidden="true">
      <div className="nova-product-media">
        <div className="nova-skeleton-block nova-skeleton-media" />
      </div>

      <div className="card-body d-flex flex-column gap-1 pt-2 pb-3 px-3">
        <div className="nova-skeleton-block nova-skeleton-title" />
        <div className="nova-skeleton-block nova-skeleton-price mt-1" />
        <div className="pt-1">
          <div className="nova-skeleton-block nova-skeleton-rating" />
        </div>

        {showAddToCart && (
          <div className="mt-auto pt-2">
            <div className="nova-skeleton-block nova-skeleton-btn" />
          </div>
        )}
      </div>
    </div>
  );
}
