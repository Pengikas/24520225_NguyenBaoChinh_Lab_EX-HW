import { EvidenceCard } from './EvidenceCard.jsx';

export function EvidenceGrid({ clips, page, pageSize = 6, onPageChange }) {
  // Pure derivation in render pass - Zero useEffect
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  const startIdx = (page - 1) * pageSize;
  const visibleItems = clips.slice(startIdx, startIdx + pageSize);

  return (
    <div className="evidence-container">
      <div className="grid-layout">
        {visibleItems.map(clip => (
          <EvidenceCard key={clip._id} clip={clip} />
        ))}
      </div>

      {onPageChange && (
        <nav className="lab5-pagination" aria-label="Evidence Pagination">
          <button
            type="button"
            className="lab5-page-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, index) => {
            const pageNumber = index + 1;
            return (
              <button
                key={pageNumber}
                type="button"
                className={`lab5-page-btn ${page === pageNumber ? 'active' : ''}`}
                aria-current={page === pageNumber ? 'page' : undefined}
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            type="button"
            className="lab5-page-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>

          <span className="lab5-page-info">
            Page {page} / {totalPages} ({clips.length} clips)
          </span>
        </nav>
      )}
    </div>
  );
}
