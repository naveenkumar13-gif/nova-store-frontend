import { useState } from 'react';
import Rating from '../../../../components/Rating';
import './ProductTabs.css';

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

  const reviewCount = product.reviewCount ?? product.reviews?.length ?? 0;
  const formattedReviewCount = new Intl.NumberFormat('en-US').format(reviewCount);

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
            <p className="mb-0">{product.description}</p>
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
                      <td>{row.value}</td>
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
          {typeof product.rating === 'number' && (
            <div className="d-flex align-items-center gap-2 mb-3">
              <Rating
                value={product.rating}
                reviewCountLabel={`${formattedReviewCount} Reviews`}
              />
            </div>
          )}

          {product.reviews && product.reviews.length > 0 ? (
            <div className="d-flex flex-column gap-3">
              {product.reviews.map((review) => (
                <div key={review.id} className="border rounded-3 p-3 bg-light bg-opacity-50">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-semibold text-dark">{review.author}</span>
                    <Rating value={review.rating} />
                  </div>
                  <p className="small text-secondary mb-1">{review.comment}</p>
                  {review.date && (
                    <span className="small text-muted">{formatReviewDate(review.date)}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted mb-0">
              No written customer reviews have been submitted for this product yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
