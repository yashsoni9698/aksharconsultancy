"use client";

import { ArrowDown, ArrowUp, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { type ActionResult, deleteContent, moveContent, toggleContent } from "@/app/admin/actions";
import { Photo } from "@/components/media/Photo";
import { ConfirmButton } from "./ConfirmButton";

export type Row = { id: string; primary: string; secondary: string; thumbnail: string; isActive: boolean; isFeatured: boolean; isSample: boolean; group: string };

type Props = { resource: string; singular: string; rows: Row[]; thumbnails: boolean; canFeature: boolean };

export function RecordTable({ resource, singular, rows, thumbnails, canFeature }: Props) {
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const [shown, change] = useOptimistic(rows, (current: Row[], patch: Partial<Row> & { id: string }) => current.map((r) => (r.id === patch.id ? { ...r, ...patch } : r)));

  const act = (work: () => Promise<ActionResult>, patch?: Partial<Row> & { id: string }) =>
    start(async () => {
      if (patch) change(patch);
      const result = await work();
      setError(result.ok ? "" : result.error);
    });

  const icon = "grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-brand-50 hover:text-ink disabled:opacity-25";

  return (
    <>
      {error && <p role="alert" className="mb-4 rounded-lg bg-danger/8 px-4 py-3 text-danger">{error}</p>}
      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[40rem] text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-medium">Name</th>
              {canFeature && <th scope="col" className="px-3 py-3.5 font-medium">Featured</th>}
              <th scope="col" className="px-3 py-3.5 font-medium">On website</th>
              <th scope="col" className="px-3 py-3.5 font-medium">Order</th>
              <th scope="col" className="px-5 py-3.5"><span className="sr-only">Delete</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={row.id} className="border-b border-line/70 last:border-0">
                <th scope="row" className="px-5 py-3 font-normal">
                  <Link href={`/admin/${resource}/${row.id}`} className="group flex items-center gap-4">
                    {thumbnails && (
                      <span className="relative h-13 w-18 shrink-0 overflow-hidden rounded-lg bg-brand-100">{row.thumbnail && <Photo src={row.thumbnail} alt="" sizes="72px" />}</span>
                    )}
                    <span className="min-w-0">
                      <span className="block font-medium group-hover:text-brand-700 group-hover:underline group-hover:underline-offset-4">{row.primary}</span>
                      <span className="line-clamp-1 text-sm text-muted">{row.secondary}</span>
                      {row.isSample && <span className="mt-1 inline-block rounded bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800">Sample, replace before launch</span>}
                    </span>
                  </Link>
                </th>
                {canFeature && (
                  <td className="px-3">
                    <button type="button" aria-pressed={row.isFeatured} aria-label={`Feature ${row.primary}`} onClick={() => act(() => toggleContent(resource, row.id, "isFeatured", !row.isFeatured), { id: row.id, isFeatured: !row.isFeatured })} className={icon}>
                      <Star className="size-5 text-brand-700" strokeWidth={1.5} fill={row.isFeatured ? "currentColor" : "none"} />
                    </button>
                  </td>
                )}
                <td className="px-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={row.isActive}
                    aria-label={`Show ${row.primary} on website`}
                    onClick={() => act(() => toggleContent(resource, row.id, "isActive", !row.isActive), { id: row.id, isActive: !row.isActive })}
                    className="relative my-3 h-6 w-11 rounded-full bg-line transition-colors after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-white after:transition-transform aria-checked:bg-brand-700 aria-checked:after:translate-x-5"
                  />
                </td>
                <td className="px-3">
                  <span className="flex">
                    <button type="button" className={icon} disabled={busy || i === 0 || shown[i - 1].group !== row.group} onClick={() => act(() => moveContent(resource, row.id, -1))} aria-label={`Move ${row.primary} up`}><ArrowUp className="size-4.5" /></button>
                    <button type="button" className={icon} disabled={busy || i === shown.length - 1 || shown[i + 1].group !== row.group} onClick={() => act(() => moveContent(resource, row.id, 1))} aria-label={`Move ${row.primary} down`}><ArrowDown className="size-4.5" /></button>
                  </span>
                </td>
                <td className="px-5 text-right">
                  <ConfirmButton
                    label={<Trash2 className="size-4.5" />}
                    ariaLabel={`Delete ${row.primary}`}
                    title={`Delete this ${singular}?`}
                    text={`“${row.primary}” will be removed from the website for good. To hide it instead, turn off “On website”.`}
                    confirm="Delete"
                    action={() => deleteContent(resource, row.id)}
                    className={`${icon} hover:text-danger`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
