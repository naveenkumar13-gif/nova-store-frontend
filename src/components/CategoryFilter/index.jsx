/**
 * Accessible category select filter.
 */
export default function CategoryFilter({ categories = [], value, onChange }) {
  return (
    <div className="w-100">
      <label htmlFor="catalog-category" className="form-label small fw-semibold mb-1">
        Category
      </label>
      <select
        id="catalog-category"
        className="form-select form-select-sm"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All Categories</option>
        {categories.map((slug) => (
          <option key={slug} value={slug}>
            {slug.replace(/-/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())}
          </option>
        ))}
      </select>
    </div>
  );
}
