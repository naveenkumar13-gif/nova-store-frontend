import { ALLOWED_CATEGORY_SLUGS, getCategoryLabel } from '../../config/categories';

/**
 * Accessible category select filter restricted to electronics categories.
 */
export default function CategoryFilter({ categories = ALLOWED_CATEGORY_SLUGS, value, onChange }) {
  const options = categories.length > 0 ? categories : ALLOWED_CATEGORY_SLUGS;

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
        <option value="">All Electronics</option>
        {options.map((slug) => (
          <option key={slug} value={slug}>
            {getCategoryLabel(slug)}
          </option>
        ))}
      </select>
    </div>
  );
}
