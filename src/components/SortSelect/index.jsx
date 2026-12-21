const SORT_OPTIONS = [
  { value: 'popularity', label: 'Sort by: Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Rating: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

/**
 * Accessible sort order selector for the Shop catalog.
 */
export default function SortSelect({ value = 'popularity', onChange }) {
  return (
    <div className="d-inline-flex align-items-center">
      <label htmlFor="catalog-sort" className="visually-hidden">
        Sort products
      </label>
      <select
        id="catalog-sort"
        className="form-select form-select-sm fw-semibold"
        style={{ minWidth: '180px' }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
