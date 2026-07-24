import './Pagination.css';

/**
 * Page controls matching the backend's { page, pages } pagination shape.
 * Shows first/last, current +-1, and ellipses between gaps.
 *
 * @param {number} page - current page (1-based).
 * @param {number} pages - total page count.
 * @param {(page: number) => void} onChange
 */
export function Pagination({ page, pages, onChange, className = '', ...rest }) {
  if (pages <= 1) return null;

  const items = [];
  for (let p = 1; p <= pages; p++) {
    const isEdge = p === 1 || p === pages;
    const isNear = Math.abs(p - page) <= 1;
    if (isEdge || isNear) {
      items.push(p);
    } else if (items[items.length - 1] !== '…') {
      items.push('…');
    }
  }

  return (
    <nav className={`matcha-pagination ${className}`} aria-label="Pagination" {...rest}>
      <button
        type="button"
        className="matcha-pagination__button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      {items.map((item, i) =>
        item === '…' ? (
          <span key={`gap-${i}`} className="matcha-pagination__ellipsis" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`matcha-pagination__button ${
              item === page ? 'matcha-pagination__button--current' : ''
            }`}
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        className="matcha-pagination__button"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </nav>
  );
}
