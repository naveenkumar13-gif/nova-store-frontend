import './Pagination.css';

/**
 * Accessible pagination bar matching the NOVA STORE Shop reference (< Previous 1 2 3 Next >).
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  const maxVisible = 5;
  let start = Math.max(1, page - Math.floor(maxVisible / 2));
  const end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  const pages = [];
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  return (
    <nav aria-label="Catalog pagination" className="mt-4">
      <div className="nova-pagination">
        <button
          type="button"
          className="nova-page-nav-btn"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          &lsaquo; Previous
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`nova-page-btn ${p === page ? 'is-active' : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          className="nova-page-nav-btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next &rsaquo;
        </button>
      </div>
    </nav>
  );
}
