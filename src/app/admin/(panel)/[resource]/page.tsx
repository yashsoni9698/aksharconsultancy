import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordTable, type Row } from "@/components/admin/RecordTable";
import { PageTitle, primaryButton } from "@/components/admin/ui";
import { isResource, resources } from "@/lib/admin/resources";
import { listRecords } from "@/lib/admin/store";
import { requireAdminPage } from "@/lib/auth";

type Props = { params: Promise<{ resource: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { resource } = await params;
  return { title: isResource(resource) ? resources[resource].title : "Not found" };
}

export default async function ListPage({ params }: Props) {
  const { resource } = await params;
  if (!isResource(resource)) notFound();
  await requireAdminPage(resource);
  const config = resources[resource];
  const groups = config.fields.find((f) => f.name === "group");
  const records = await listRecords(resource);

  const rows: Row[] = records.map((r) => {
    const view: Record<string, unknown> = {
      ...r,
      display: `${r.value}${r.suffix}`,
      groupLabel: groups?.type === "select" ? groups.options.find((o) => o.value === r.group)?.label : "",
    };
    return {
      id: String(r.id),
      primary: String(view[config.primary] ?? "") || `Untitled ${config.singular}`,
      secondary: String(view[config.secondary ?? ""] ?? ""),
      thumbnail: String(view[config.thumbnail ?? ""] ?? ""),
      isActive: !!r.isActive,
      isFeatured: !!r.isFeatured,
      isSample: !!r.isSample,
      group: String(r.group ?? ""),
    };
  });

  return (
    <>
      <PageTitle title={config.title} text={config.intro}>
        <Link href={`/admin/${resource}/new`} className={primaryButton}><Plus className="size-4" />Add {config.singular}</Link>
      </PageTitle>
      {rows.length ? (
        <RecordTable resource={resource} singular={config.singular} rows={rows} thumbnails={!!config.thumbnail} canFeature={resource === "packages"} />
      ) : (
        <p className="rounded-2xl bg-white p-8 text-muted">{config.empty}</p>
      )}
    </>
  );
}
