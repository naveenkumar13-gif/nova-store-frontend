import { useState } from 'react';
import { StarIcon } from '../../../../components/Icons';
import Rating from '../../../../components/Rating';
import './ProductTabs.css';

const REVIEWS_BATCH_SIZE = 10;
const SCROLL_THRESHOLD = 5;

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatReviewDate(rawDate) {
  if (!rawDate) return '';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }
  return dateFormatter.format(parsed);
}

function ReviewStars({ rating }) {
  const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return (
    <div
      className="d-inline-flex align-items-center gap-1"
      aria-label={`Rated ${safeRating} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <span
          key={idx}
          style={{
            color: idx < safeRating ? 'var(--nova-star-color)' : '#cbd5e1',
            display: 'inline-flex',
          }}
        >
          <StarIcon size={14} />
        </span>
      ))}
    </div>
  );
}

const TABS = [
  { id: 'description', label: 'Description' },
  { id: 'specifications', label: 'Specifications' },
  { id: 'reviews', label: 'Reviews' },
];

/**
 * Keyboard-accessible Description, Specifications, and Reviews tabs.
 */
export default function ProductTabs({ product }) {
  const [activeTab, setActiveTab] = useState('description');
  const [visibleCount, setVisibleCount] = useState(REVIEWS_BATCH_SIZE);

  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const totalReviewCount =
    typeof product.reviewCount === 'number' && product.reviewCount >= 0
      ? product.reviewCount
      : reviews.length;
  const formattedReviewCount = new Intl.NumberFormat('en-US').format(totalReviewCount);
  const isSampleOnly = reviews.length > 0 && totalReviewCount > reviews.length;
  const isScrollable = reviews.length > SCROLL_THRESHOLD;
  const visibleReviews = reviews.slice(0, visibleCount);
  const hasMoreReviews = visibleCount < reviews.length;

  const handleKeyDown = (event, index) => {
    if (event.key === 'ArrowRight') {
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (event.key === 'ArrowLeft') {
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  const specs = Array.isArray(product.specifications) ? product.specifications : [];

  return (
    <div className="mt-4">
      <div className="nova-tabs-nav" role="tablist" aria-label="Product information">
        {TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const label =
            tab.id === 'reviews' ? `${tab.label} (${formattedReviewCount})` : tab.label;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`nova-tab-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {label}
            </button>
          );
        })}
      </div>

      {activeTab === 'description' && (
        <div
          id="panel-description"
          role="tabpanel"
          aria-labelledby="tab-description"
          className="nova-tab-panel"
        >
          {product.description ? (
            <p className="mb-0 nova-tab-description">{product.description}</p>
          ) : (
            <p className="text-muted mb-0">No product description available.</p>
          )}
        </div>
      )}

      {activeTab === 'specifications' && (
        <div
          id="panel-specifications"
          role="tabpanel"
          aria-labelledby="tab-specifications"
          className="nova-tab-panel"
        >
          {specs.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-sm table-bordered mb-0">
                <tbody>
                  {specs.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className="bg-light text-dark" style={{ width: '38%' }}>
                        {row.label}
                      </th>
                      <td className="nova-spec-value">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">No specifications available for this product.</p>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div
          id="panel-reviews"
          role="tabpanel"
          aria-labelledby="tab-reviews"
          className="nova-tab-panel"
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            {typeof product.rating === 'number' ? (
              <Rating
                value={product.rating}
                reviewCountLabel={`${formattedReviewCount} Reviews`}
              />
            ) : (
              <span className="small text-secondary">
                {formattedReviewCount} Reviews
              </span>
            )}

            {isSampleOnly && (
              <span className="small text-muted">
                Showing {reviews.length} of {formattedReviewCount} reviews
              </span>
            )}
          </div>

          {reviews.length > 0 ? (
            <>
              <div
                className={isScrollable ? 'nova-reviews-scroll' : 'd-flex flex-column gap-3'}
                tabIndex={isScrollable ? 0 : undefined}
                role={isScrollable ? 'region' : undefined}
                aria-label={isScrollable ? 'Customer reviews list' : undefined}
              >
                <div className="d-flex flex-column gap-3">
                  {visibleReviews.map((review) => (
                    <article
                      key={review.id}
                      className="border rounded-3 p-3 bg-light bg-opacity-50"
                    >
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <span className="fw-semibold text-dark">{review.author}</span>
                        <ReviewStars rating={review.rating} />
                      </div>
                      {review.comment && (
                        <p className="small text-secondary mb-1 nova-tab-description">
                          {review.comment}
                        </p>
                      )}
                      {review.date && (
                        <span className="small text-muted">{formatReviewDate(review.date)}</span>
                      )}
                    </article>
                  ))}
                </div>
              </div>

              {hasMoreReviews && (
                <div className="d-flex align-items-center justify-content-between gap-2 mt-3">
                  <span className="small text-muted">
                    Showing {visibleReviews.length} of {reviews.length} available reviews
                  </span>
                  <button
                    type="button"
                    className="btn btn-nova-outline btn-sm"
                    onClick={() => setVisibleCount((prev) => prev + REVIEWS_BATCH_SIZE)}
                  >
                    Load More Reviews
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-muted mb-0">
              {totalReviewCount > 0
                ? `Rated across ${formattedReviewCount} reviews. No written customer reviews are available to display.`
                : 'No written customer reviews have been submitted for this product yet.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
