/**
 * Accessible search input with clear button for catalog filtering.
 */
export default function SearchBar({ value, onChange, placeholder = 'Search products...' }) {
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
