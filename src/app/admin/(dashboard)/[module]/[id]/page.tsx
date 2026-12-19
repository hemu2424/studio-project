import Link from "next/link";
import { notFound } from "next/navigation";
import { isModule, modules } from "@/features/cms/config";
import { getContent, editorOptions } from "@/features/cms/queries";
import { requireAdmin } from "@/features/auth/guards";
import { ContentForm } from "@/components/forms/content-form";
export default async function ContentEditor({
  params,
}: {
  params: Promise<{ module: string; id: string }>;
}) {
  const { module, id } = await params;
  if (!isModule(module)) notFound();
  await requireAdmin(module);
  const creating = id === "new";
  const [row, options] = await Promise.all([
    creating ? Promise.resolve<Record<string, unknown>>({}) : getContent(module, id),
    editorOptions(),
  ]);
  if (!row) notFound();
  const serializable: Record<string, unknown> = {};
  for (const field of modules[module].fields)
    if (row[field.name] !== undefined) serializable[field.name] = row[field.name] ?? "";
  return (
    <>
      <Link className="text-link" href={`/admin/${module}`} style={{ marginBottom: 25 }}>
        Back to {modules[module].title.toLowerCase()}
      </Link>
      <div className="admin-title">
        <div>
          <h1>
            {creating ? "New" : "Edit"} {modules[module].singular.toLowerCase()}
          </h1>
          <p>Create with intention. Publish when it feels right.</p>
        </div>
      </div>
      <ContentForm
        module={module}
        id={creating ? null : id}
        initial={serializable}
        options={options}
      />
    </>
  );
}
