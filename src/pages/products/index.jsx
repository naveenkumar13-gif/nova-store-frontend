import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { getCategoryLabel } from '../../config/categories';
import SearchBar from '../../components/SearchBar';
import CategoryFilter from '../../components/CategoryFilter';
import SortSelect from '../../components/SortSelect';
import ProductGrid from '../../components/ProductGrid';
import Pagination from '../../components/Pagination';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import './products.css';

const PAGE_SIZE = 12;

/**
 * Product catalog page with URL-synced search, category filter, sort, and pagination.
 */
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const sort = searchParams.get('sort') ?? '';
  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [searchDraft, setSearchDraft] = useState({ baseQ: q, value: q });
  const searchInput = searchDraft.baseQ === q ? searchDraft.value : q;

  const handleSearchChange = (nextValue) => {
    setSearchDraft({ baseQ: q, value: nextValue });
  };

  // Debounce typed search into URL query params and reset page to 1.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === q) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) {
            next.set('q', trimmed);
          } else {
            next.delete('q');
          }
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, q, setSearchParams]);

  const { items, total, page: activePage, totalPages, categories, isLoading, error, retry } =
    useProducts({
      q,
      category,
      sort,
      page,
      pageSize: PAGE_SIZE,
    });

  const handleCategoryChange = (nextCategory) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextCategory) {
        next.set('category', nextCategory);
      } else {
        next.delete('category');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handleSortChange = (nextSort) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextSort) {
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
    setSearchDraft({ baseQ: '', value: '' });
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(q || category || sort);
  const startItem = total === 0 ? 0 : (activePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(total, activePage * PAGE_SIZE);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-end gap-2">
        <div>
          <h1 className="h2 fw-bold mb-1">Product Catalog</h1>
          <p className="text-secondary small mb-0">
            Browse products, filter by category, and sort results.
          </p>
        </div>

        {!isLoading && !error && (
          <p className="small fw-semibold text-secondary mb-0" role="status">
            {total === 0
              ? '0 results'
              : `Showing ${startItem}–${endItem} of ${total} products`}
          </p>
        )}
      </div>

      {/* Filter & Sort Controls */}
      <section className="nova-catalog-controls" aria-label="Catalog filters">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-5">
            <SearchBar
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search by title, brand, or keyword..."
            />
          </div>

          <div className="col-12 col-sm-6 col-md-3">
            <CategoryFilter
              categories={categories}
              value={category}
              onChange={handleCategoryChange}
            />
          </div>

          <div className="col-12 col-sm-6 col-md-2">
            <SortSelect value={sort} onChange={handleSortChange} />
          </div>

          <div className="col-12 col-md-2 d-grid">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={!hasActiveFilters}
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top">
            <span className="small text-secondary fw-semibold">Active filters:</span>
            {q && <span className="nova-filter-chip">Search: &ldquo;{q}&rdquo;</span>}
            {category && (
              <span className="nova-filter-chip">Category: {getCategoryLabel(category)}</span>
            )}
            {sort && <span className="nova-filter-chip">Sort: {sort}</span>}
          </div>
        )}
      </section>

      {/* Catalog Results */}
      {isLoading && <LoadingState count={8} label="Loading catalog products..." />}

      {!isLoading && error && (
        <ErrorState
          title="Could not load catalog"
          message={error.message}
          onRetry={retry}
        />
      )}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState
          title="No matching products"
          message="No products matched your current search or category filters."
          actionLabel="Reset Filters"
          onAction={handleResetFilters}
        />
      )}

      {!isLoading && !error && items.length > 0 && (
        <>
          <ProductGrid products={items} />
          <Pagination
            page={activePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
