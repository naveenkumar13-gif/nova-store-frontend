const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'rating-desc', label: 'Rating: High to Low' },
];

/**
 * Accessible sort order selector for the catalog.
 */
export default function SortSelect({ value, onChange }) {
  return (
    <div className="w-100">
      <label htmlFor="catalog-sort" className="form-label small fw-semibold mb-1">
        Sort by
      </label>
      <select
        id="catalog-sort"
        className="form-select form-select-sm"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value || 'default'} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
