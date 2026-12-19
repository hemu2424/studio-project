import Link from "next/link";
export function Pagination({
  page,
  total,
  pageSize = 12,
  path,
  query = {},
}: {
  page: number;
  total: number;
  pageSize?: number;
  path: string;
  query?: Record<string, string>;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (next: number) => `${path}?${new URLSearchParams({ ...query, page: String(next) })}`;
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages && <Link href={href(page + 1)}>Next</Link>}
    </nav>
  );
}
export function pageNumber(value?: string) {
  return Math.min(10000, Math.max(1, Number.parseInt(value || "1", 10) || 1));
}
