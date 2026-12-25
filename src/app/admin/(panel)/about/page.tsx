import type { Metadata } from "next";
import { saveAbout } from "@/app/admin/actions";
import { RecordForm } from "@/components/admin/RecordForm";
import { PageTitle } from "@/components/admin/ui";
import type { Field } from "@/lib/admin/resources";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "About Us" };

const fields: Field[] = [
  { name: "heading", label: "Heading", type: "text", section: "Company" },
  { name: "introduction", label: "Company introduction", type: "textarea", rows: 4 },
  { name: "experience", label: "Our experience", type: "textarea", rows: 4 },
  { name: "commitment", label: "Our commitment to customers", type: "textarea", rows: 3 },
  { name: "mission", label: "Mission", type: "textarea", rows: 3, section: "Mission and reasons" },
  { name: "vision", label: "Vision", type: "textarea", rows: 3 },
  { name: "whyChooseUs", label: "Why choose us", type: "list", hint: "One reason per line. The first four appear on the homepage." },
  { name: "imageUrl", label: "Main image", type: "image", section: "Images", hint: "Used on the homepage and the About Us page." },
  { name: "imageSecondary", label: "Closing image", type: "image", hint: "Fills the bottom of the About Us page." },
];

export default async function AboutAdminPage() {
  await requireAdminPage("about");
  const about = await db.aboutUsContent.findUnique({ where: { id: 1 } });
  const source = (about ?? {}) as Record<string, unknown>;
  const initial = Object.fromEntries(fields.map((f) => [f.name, source[f.name] ?? (f.type === "list" ? [] : "")]));
  return (
    <>
      <PageTitle title="About Us" text="Only publish facts you can stand behind, such as real dates and services." />
      <RecordForm fields={fields} initial={initial} save={saveAbout} />
    </>
  );
}
