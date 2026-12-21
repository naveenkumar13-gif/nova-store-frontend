import { SearchIcon } from '../Icons';
import './SearchBar.css';

/**
 * Reusable search input supporting both the header search bar and catalog filter bar.
 */
export default function SearchBar({
  variant = 'catalog',
  value,
  onChange,
  onSubmit,
  placeholder = 'Search products...',
}) {
  if (variant === 'header') {
    return (
      <form
        className="nova-header-search"
        role="search"
        onSubmit={onSubmit}
      >
        <label htmlFor="header-search-input" className="visually-hidden">
          Search for products, brands and more
        </label>
        <input
          id="header-search-input"
          type="search"
          className="form-control nova-header-search-input"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="submit"
          className="btn nova-header-search-btn"
          aria-label="Search"
        >
          <SearchIcon size={18} />
        </button>
      </form>
    );
  }

  return (
    <div className="w-100">
      <label htmlFor="catalog-search" className="form-label small fw-semibold mb-1">
        Search
      </label>
      <div className="input-group input-group-sm">
        <input
          id="catalog-search"
          type="search"
          className="form-control"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {value && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label="Clear search"
            onClick={() => onChange('')}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
