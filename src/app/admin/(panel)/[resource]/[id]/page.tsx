import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/ContentForm";
import { PageTitle, quietButton } from "@/components/admin/ui";
import { isResource, resources } from "@/lib/admin/resources";
import { getRecord } from "@/lib/admin/store";
import { requireAdminPage } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit" };

export default async function EditPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!isResource(resource)) notFound();
  await requireAdminPage(resource);
  const config = resources[resource];
  const isNew = id === "new";
  const record = isNew ? null : await getRecord(resource, id);
  if (!isNew && !record) notFound();

  // Send the browser only the fields the form edits.
  const source = record ?? config.defaults;
  const initial = Object.fromEntries(config.fields.map((f) => [f.name, source[f.name] ?? (f.type === "list" || f.type === "photos" || f.type === "itinerary" ? [] : "")]));
  if (Array.isArray(record?.images)) initial.images = record.images.map(({ url, alt }) => ({ url, alt }));
  if (Array.isArray(record?.itinerary)) initial.itinerary = record.itinerary.map(({ title, description, imageUrl }) => ({ title, description, imageUrl }));

  return (
    <>
      <PageTitle title={isNew ? `Add ${config.singular}` : String(record![config.primary] || `Untitled ${config.singular}`)} back={{ href: `/admin/${resource}`, label: config.title.toLowerCase() }}>
        {resource === "packages" && !!record?.isActive && <a href={`/packages/${record.slug}`} target="_blank" className={quietButton}>View on website</a>}
      </PageTitle>
      <ContentForm resource={resource} id={isNew ? null : id} fields={config.fields} initial={initial} submitLabel={isNew ? `Add ${config.singular}` : "Save changes"} />
    </>
  );
}
