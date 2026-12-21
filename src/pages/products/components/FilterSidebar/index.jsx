import { ELECTRONICS_CATEGORIES } from '../../../../config/categories';
import { PRICE_MAX_LIMIT, PRICE_MIN_LIMIT } from '../../../../services/productService';
import { formatCurrency } from '../../../../utils/money';
import { StarIcon } from '../../../../components/Icons';
import './FilterSidebar.css';

const PRICE_STEP = 1000;

function RatingStarsRow({ threshold }) {
  const fullStars = Math.floor(threshold);
  return (
    <span className="d-inline-flex align-items-center gap-1">
      {Array.from({ length: 5 }).map((_, idx) => {
        const isFilled = idx < fullStars || (threshold === 4.5 && idx === 4);
        return (
          <span
            key={idx}
            className={isFilled ? 'nova-star-filled' : 'nova-star-empty'}
            style={threshold === 4.5 && idx === 4 ? { opacity: 0.6 } : undefined}
          >
            <StarIcon size={13} />
          </span>
        );
      })}
      <span className="ms-1">&amp; above</span>
    </span>
  );
}

/**
 * Shop page left filter sidebar with Categories, dual-handle Price Range,
 * Brand checkboxes, and Rating filters.
 */
export default function FilterSidebar({
  selectedCategories,
  onToggleCategory,
  minPrice,
  maxPrice,
  onPriceChange,
  selectedBrands,
  onToggleBrand,
  minRating,
  onRatingChange,
  facets,
  isLoading = false,
  hasActiveFilters,
  onResetFilters,
}) {
  const categoryCounts = facets?.categoryCounts ?? {};
  const brandFacets = facets?.brandFacets ?? [];
  const ratingFacets = facets?.ratingFacets ?? [];

  const minPercent =
    ((minPrice - PRICE_MIN_LIMIT) / (PRICE_MAX_LIMIT - PRICE_MIN_LIMIT)) * 100;
  const maxPercent =
    ((maxPrice - PRICE_MIN_LIMIT) / (PRICE_MAX_LIMIT - PRICE_MIN_LIMIT)) * 100;

  const handleMinChange = (event) => {
    const val = Math.min(Number(event.target.value), maxPrice - PRICE_STEP);
    onPriceChange(val, maxPrice);
  };

  const handleMaxChange = (event) => {
    const val = Math.max(Number(event.target.value), minPrice + PRICE_STEP);
    onPriceChange(minPrice, val);
  };

  return (
    <aside className="nova-filter-sidebar" aria-label="Product filters">
      {/* Categories */}
      <div className="nova-filter-group">
        <div className="nova-filter-heading">
          <span>Categories</span>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              onClick={onResetFilters}
            >
              Reset
            </button>
          )}
        </div>

        <div>
          {ELECTRONICS_CATEGORIES.map((cat) => {
            const isChecked = selectedCategories.includes(cat.slug);
            const count = categoryCounts[cat.slug] ?? 0;
            return (
              <label className="nova-filter-row" key={cat.slug}>
                <span className="d-inline-flex align-items-center gap-2">
                  <input
                    type="checkbox"
                    className="nova-filter-checkbox"
                    checked={isChecked}
                    onChange={() => onToggleCategory(cat.slug)}
                  />
                  <span>{cat.label}</span>
                </span>
                {isLoading ? (
                  <span className="nova-filter-skeleton" style={{ width: '28px' }} aria-hidden="true" />
                ) : (
                  <span className="nova-filter-count">({count})</span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="nova-filter-group">
        <div className="nova-filter-heading">
          <span>Price Range</span>
        </div>

        <div className="nova-range-slider">
          <div className="nova-range-track" />
          <div
            className="nova-range-fill"
            style={{
              left: `${Math.max(0, minPercent)}%`,
              width: `${Math.max(0, maxPercent - minPercent)}%`,
            }}
          />
          <input
            type="range"
            className="nova-range-input"
            aria-label="Minimum price"
            min={PRICE_MIN_LIMIT}
            max={PRICE_MAX_LIMIT}
            step={PRICE_STEP}
            value={minPrice}
            onChange={handleMinChange}
          />
          <input
            type="range"
            className="nova-range-input"
            aria-label="Maximum price"
            min={PRICE_MIN_LIMIT}
            max={PRICE_MAX_LIMIT}
            step={PRICE_STEP}
            value={maxPrice}
            onChange={handleMaxChange}
          />
        </div>

        <div className="small fw-semibold text-dark">
          {formatCurrency(minPrice, 'INR')} &ndash; {formatCurrency(maxPrice, 'INR')}
        </div>
      </div>

      {/* Brand */}
      <div className="nova-filter-group">
        <div className="nova-filter-heading">
          <span>Brand</span>
        </div>

        {isLoading ? (
          <div className="d-flex flex-column gap-2" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div className="d-flex justify-content-between align-items-center" key={idx}>
                <span className="nova-filter-skeleton" style={{ width: '55%' }} />
                <span className="nova-filter-skeleton" style={{ width: '26px' }} />
              </div>
            ))}
          </div>
        ) : brandFacets.length === 0 ? (
          <p className="small text-secondary mb-0">No brands available</p>
        ) : (
          <div>
            {brandFacets.slice(0, 6).map((brand) => {
              const isChecked = selectedBrands.includes(brand.name);
              return (
                <label className="nova-filter-row" key={brand.name}>
                  <span className="d-inline-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      className="nova-filter-checkbox"
                      checked={isChecked}
                      onChange={() => onToggleBrand(brand.name)}
                    />
                    <span>{brand.name}</span>
                  </span>
                  <span className="nova-filter-count">({brand.count})</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Rating */}
      <div className="nova-filter-group">
        <div className="nova-filter-heading">
          <span>Rating</span>
        </div>

        {isLoading ? (
          <div className="d-flex flex-column gap-2" aria-hidden="true">
            {[4.5, 4, 3, 2].map((threshold) => (
              <div className="d-flex justify-content-between align-items-center" key={threshold}>
                <RatingStarsRow threshold={threshold} />
                <span className="nova-filter-skeleton" style={{ width: '26px' }} />
              </div>
            ))}
          </div>
        ) : (
          <div>
            {ratingFacets.map((facet) => {
              const isActive = minRating === facet.threshold;
              return (
                <button
                  key={facet.threshold}
                  type="button"
                  className={`nova-rating-filter-btn ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onRatingChange(isActive ? 0 : facet.threshold)}
                >
                  <RatingStarsRow threshold={facet.threshold} />
                  <span className="nova-filter-count">({facet.count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
