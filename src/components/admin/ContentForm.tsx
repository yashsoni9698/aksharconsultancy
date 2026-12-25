"use client";

import { saveContent } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/resources";
import { RecordForm } from "./RecordForm";

type Props = { resource: string; id: string | null; fields: Field[]; initial: Record<string, unknown>; submitLabel: string };

export function ContentForm({ resource, id, fields, initial, submitLabel }: Props) {
  return <RecordForm fields={fields} initial={initial} save={(values) => saveContent(resource, id, values)} doneHref={`/admin/${resource}`} submitLabel={submitLabel} />;
}
