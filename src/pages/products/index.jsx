import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { usePageMeta } from '../../hooks/usePageMeta';
import { getCategoryLabel } from '../../config/categories';
import { PRICE_MAX_LIMIT, PRICE_MIN_LIMIT } from '../../services/productService';
import { formatCurrency } from '../../utils/money';
import FilterSidebar from './components/FilterSidebar';
import SortSelect from '../../components/SortSelect';
import ProductGrid from '../../components/ProductGrid';
import Pagination from '../../components/Pagination';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import './products.css';

const PAGE_SIZE = 6;

/**
 * NOVA STORE Shop page matching the reference layout:
 * Breadcrumb, left FilterSidebar (collapsible on mobile), 3-column ProductGrid (6/page), and Pagination.
 */
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const q = searchParams.get('q') ?? '';
  const categoryParam = searchParams.get('category') ?? '';
  const selectedCategories = categoryParam
    ? categoryParam.split(',').map((c) => c.trim()).filter(Boolean)
    : [];

  const brandParam = searchParams.get('brand') ?? '';
  const selectedBrands = brandParam
    ? brandParam.split(',').map((b) => b.trim()).filter(Boolean)
    : [];

  const rawMin = Number(searchParams.get('minPrice'));
  const rawMax = Number(searchParams.get('maxPrice'));
  const minPrice = Number.isFinite(rawMin) && rawMin >= PRICE_MIN_LIMIT ? rawMin : PRICE_MIN_LIMIT;
  const maxPrice = Number.isFinite(rawMax) && rawMax <= PRICE_MAX_LIMIT && rawMax > 0 ? rawMax : PRICE_MAX_LIMIT;

  const rawRating = Number(searchParams.get('rating'));
  const minRating = Number.isFinite(rawRating) && rawRating > 0 ? rawRating : 0;

  const sort = searchParams.get('sort') || 'popularity';
  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const {
    items,
    total,
    page: activePage,
    totalPages,
    facets,
    isLoading,
    error,
    retry,
  } = useProducts({
    q,
    categories: selectedCategories,
    brands: selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
    pageSize: PAGE_SIZE,
  });

  const handleToggleCategory = (slug) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const updated = selectedCategories.includes(slug)
        ? selectedCategories.filter((c) => c !== slug)
        : [...selectedCategories, slug];
      if (updated.length > 0) {
        next.set('category', updated.join(','));
      } else {
        next.delete('category');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handleToggleBrand = (brandName) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const updated = selectedBrands.includes(brandName)
        ? selectedBrands.filter((b) => b !== brandName)
        : [...selectedBrands, brandName];
      if (updated.length > 0) {
        next.set('brand', updated.join(','));
      } else {
        next.delete('brand');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handlePriceChange = (nextMin, nextMax) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextMin > PRICE_MIN_LIMIT) {
        next.set('minPrice', String(nextMin));
      } else {
        next.delete('minPrice');
      }
      if (nextMax < PRICE_MAX_LIMIT) {
        next.set('maxPrice', String(nextMax));
      } else {
        next.delete('maxPrice');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handleRatingChange = (nextRating) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextRating > 0) {
        next.set('rating', String(nextRating));
      } else {
        next.delete('rating');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handleSortChange = (nextSort) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextSort && nextSort !== 'popularity') {
        next.set('sort', nextSort);
      } else {
        next.delete('sort');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handlePageChange = (nextPage) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(nextPage));
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    q ||
      selectedCategories.length > 0 ||
      selectedBrands.length > 0 ||
      minPrice > PRICE_MIN_LIMIT ||
      maxPrice < PRICE_MAX_LIMIT ||
      minRating > 0
  );
  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    (minRating > 0 ? 1 : 0) +
    (minPrice > PRICE_MIN_LIMIT || maxPrice < PRICE_MAX_LIMIT ? 1 : 0);

  const headingLabel =
    selectedCategories.length === 1
      ? getCategoryLabel(selectedCategories[0])
      : selectedCategories.length > 1
        ? selectedCategories.map(getCategoryLabel).join(', ')
        : 'All Electronics';

  usePageMeta({
    title: `${headingLabel} — NOVA STORE`,
    description: `Browse ${headingLabel.toLowerCase()} with dynamic price, brand, and rating filters at NOVA STORE.`,
  });

  return (
    <div className="d-flex flex-column gap-3">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="nova-shop-breadcrumb">
        <Link to="/">Home</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <span className="fw-medium text-dark">{headingLabel}</span>
      </nav>

      {/* Mobile Filter Toggle */}
      <div className="d-lg-none">
        <button
          type="button"
          className={`nova-mobile-filter-toggle${isMobileFiltersOpen ? ' is-open' : ''}`}
          aria-expanded={isMobileFiltersOpen}
          aria-controls="shop-filter-sidebar"
          onClick={() => setIsMobileFiltersOpen((prev) => !prev)}
        >
          <span className="nova-mobile-filter-leading">
            <span className="nova-mobile-filter-icon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
            </span>
            <span className="nova-mobile-filter-copy">
              <span className="nova-mobile-filter-title">Filters</span>
              {activeFilterCount > 0 && (
                <span className="nova-mobile-filter-count">
                  {activeFilterCount} active
                </span>
              )}
            </span>
          </span>
          <span className="nova-mobile-filter-trailing">
            <span>{isMobileFiltersOpen ? 'Hide' : 'Show'}</span>
            <svg
              className="nova-mobile-filter-chevron"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>
      </div>

      <div className="row g-4 align-items-start">
        {/* Left Sidebar */}
        <div
          id="shop-filter-sidebar"
          className={`col-12 col-lg-3 ${isMobileFiltersOpen ? 'd-block' : 'd-none d-lg-block'}`}
        >
          <FilterSidebar
            selectedCategories={selectedCategories}
            onToggleCategory={handleToggleCategory}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onPriceChange={handlePriceChange}
            selectedBrands={selectedBrands}
            onToggleBrand={handleToggleBrand}
            minRating={minRating}
            onRatingChange={handleRatingChange}
            facets={facets}
            isLoading={isLoading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Main Product Area */}
        <div className="col-12 col-lg-9">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3">
            <div className="d-flex align-items-baseline gap-2 flex-wrap">
              <h1 className="nova-shop-title">{headingLabel}</h1>
              {isLoading ? (
                <span className="nova-shop-count" role="status">
                  (Loading...)
                </span>
              ) : (
                !error && (
                  <span className="nova-shop-count" role="status">
                    ({total} {total === 1 ? 'Product' : 'Products'})
                  </span>
                )
              )}
            </div>

            <SortSelect value={sort} onChange={handleSortChange} />
          </div>

          {hasActiveFilters && (
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              {q && <span className="nova-filter-chip">Search: &ldquo;{q}&rdquo;</span>}
              {selectedBrands.map((b) => (
                <span key={b} className="nova-filter-chip">
                  Brand: {b}
                </span>
              ))}
              {(minPrice > PRICE_MIN_LIMIT || maxPrice < PRICE_MAX_LIMIT) && (
                <span className="nova-filter-chip">
                  Price: {formatCurrency(minPrice, 'INR')} &ndash;{' '}
                  {formatCurrency(maxPrice, 'INR')}
                </span>
              )}
              {minRating > 0 && (
                <span className="nova-filter-chip">{minRating}&#9733; &amp; above</span>
              )}
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                onClick={handleResetFilters}
              >
                Clear All
              </button>
            </div>
          )}

          {error && (
            <ErrorState
              title="Could not load products"
              message={error.message}
              onRetry={retry}
            />
          )}

          {!isLoading && !error && items.length === 0 && (
            <EmptyState
              title="No matching products"
              message="No electronics matched your selected filters or search query."
              actionLabel="Reset Filters"
              onAction={handleResetFilters}
            />
          )}

          {!error && (isLoading || items.length > 0) && (
            <>
              <ProductGrid
                products={items}
                isLoading={isLoading}
                skeletonCount={PAGE_SIZE}
                loadingLabel="Loading products..."
                columnsClass="row-cols-1 row-cols-sm-2 row-cols-md-3"
                showAddToCart
              />
              {!isLoading && (
                <Pagination
                  page={activePage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
