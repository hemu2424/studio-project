import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { isModule, modules } from "@/features/cms/config";
import { listContent } from "@/features/cms/queries";
import { requireAdmin } from "@/features/auth/guards";
import { Pagination, pageNumber } from "@/components/ui/pagination";
import { formatDate } from "@/lib/utils";
export default async function ContentList({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { module } = await params;
  if (!isModule(module)) notFound();
  await requireAdmin(module);
  const { q = "", status = "", page: rawPage } = await searchParams,
    page = pageNumber(rawPage);
  const config = modules[module],
    result = await listContent(module, q, status, page);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <Link className="btn" href={`/admin/${module}/new`}>
          <Plus size={17} />
          Add {config.singular.toLowerCase()}
        </Link>
      </div>
      <form className="toolbar">
        <input
          name="q"
          className="input"
          placeholder={`Search ${config.title.toLowerCase()}…`}
          aria-label="Search content"
          defaultValue={q}
        />
        {module !== "categories" && (
          <select
            name="status"
            className="input"
            aria-label="Publication status"
            defaultValue={status}
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        )}
        <button className="btn btn-small btn-outline">Apply</button>
        {(q || status) && (
          <Link href={`/admin/${module}`} className="text-link">
            Clear
          </Link>
        )}
      </form>
      <div className="panel">
        <div className="panel-heading">
          <h2>
            {config.title}{" "}
            <span className="muted" style={{ fontSize: ".8rem" }}>
              ({result.total})
            </span>
          </h2>
        </div>
        {result.rows.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Created</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link href={`/admin/${module}/${r.id}`}>{r.name}</Link>
                      {r.slug && (
                        <small className="muted" style={{ display: "block" }}>
                          /{r.slug}
                        </small>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span>
                    </td>
                    <td>{r.sortOrder}</td>
                    <td>{formatDate(r.createdAt)}</td>
                    <td>
                      <Link className="row" href={`/admin/${module}/${r.id}`}>
                        <Pencil size={14} />
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <h3>
              {q || status
                ? "No matching content"
                : `Your ${config.title.toLowerCase()} starts here.`}
            </h3>
            <p>
              {q || status
                ? "Try adjusting your filters."
                : `Create your first ${config.singular.toLowerCase()} to get started.`}
            </p>
          </div>
        )}
      </div>
      <Pagination
        page={page}
        total={result.total}
        path={`/admin/${module}`}
        query={{ q, status }}
      />
    </>
  );
}
