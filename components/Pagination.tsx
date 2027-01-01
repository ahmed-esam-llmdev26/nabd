/* Pagination: newer / position / older. Hidden when there is one page. */
export default function Pagination({
  page,
  pages,
  hrefFor,
  labels,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
  labels: { newer: string; older: string; page: string; of: string };
}) {
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label={labels.page}>
      {page > 1 ? (
        <a className="pager-step" href={hrefFor(page - 1)} rel="prev">
          ← {labels.newer}
        </a>
      ) : (
        <span className="pager-step is-empty" />
      )}
      <span className="pager-count">
        {labels.page} {page} {labels.of} {pages}
      </span>
      {page < pages ? (
        <a className="pager-step" href={hrefFor(page + 1)} rel="next">
          {labels.older} →
        </a>
      ) : (
        <span className="pager-step is-empty" />
      )}
    </nav>
  );
}
