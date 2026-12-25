"use client";

import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ActionResult } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/resources";
import { MediaField } from "./MediaField";
import { uploadFile } from "./upload";
import { inputClass, primaryButton, quietButton } from "./ui";

type Values = Record<string, unknown>;
type Errors = Record<string, string>;
type Props = {
  fields: Field[];
  initial: Values;
  save: (values: Values) => Promise<ActionResult>;
  /** Where to go after saving. Without it, the form stays open. */
  doneHref?: string;
  submitLabel?: string;
};

export function RecordForm({ fields, initial, save, doneHref, submitLabel = "Save changes" }: Props) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (name: string, value: unknown) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== name && !key.startsWith(`${name}.`))));
    setDirty(true);
    setMessage(null);
  };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const result = await save(values);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setMessage({ ok: false, text: result.error });
        requestAnimationFrame(() => form.current?.querySelector("[data-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
        return;
      }
      setDirty(false);
      if (doneHref) router.push(doneHref);
      else setMessage({ ok: true, text: "Changes saved. They are live on the website." });
    } catch {
      setMessage({ ok: false, text: "Nothing was saved. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  const sections = fields.reduce<{ title?: string; fields: Field[] }[]>((all, field) => {
    if (field.section || !all.length) all.push({ title: field.section, fields: [] });
    all[all.length - 1].fields.push(field);
    return all;
  }, []);

  return (
    <form ref={form} onSubmit={submit} noValidate className="max-w-4xl">
      <div className="grid gap-6">
        {sections.map((section, i) => (
          <section key={section.title ?? i} className="rounded-2xl bg-white p-5 sm:p-8">
            {section.title && <h2 className="mb-6 text-xl tracking-[-0.02em]">{section.title}</h2>}
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              {section.fields.map((field) => (
                <FieldRow key={field.name} field={field} value={values[field.name]} errors={errors} onChange={(v) => set(field.name, v)} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="sticky bottom-0 z-10 -mx-1 mt-6 flex flex-wrap items-center gap-4 bg-brand-50/95 px-1 py-4 backdrop-blur">
        <button type="submit" disabled={saving} className={primaryButton}>{saving ? "Saving…" : submitLabel}</button>
        {doneHref && <button type="button" onClick={() => router.push(doneHref)} className={quietButton}>Cancel</button>}
        <p role="status" className={`text-[0.9375rem] ${message?.ok ? "text-brand-700" : "text-danger"}`}>{message?.text}</p>
      </div>
    </form>
  );
}

function FieldRow({ field, value, errors, onChange }: { field: Field; value: unknown; errors: Errors; onChange: (value: unknown) => void }) {
  const error = errors[field.name];
  const id = `field-${field.name}`;
  const describedBy = [field.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const common = { id, "aria-invalid": !!error, "aria-describedby": describedBy };
  const text = value === null || value === undefined ? "" : String(value);
  const grouped = field.type === "photos" || field.type === "itinerary" || field.type === "rating";

  if (field.type === "toggle") {
    return (
      <label className={`flex cursor-pointer items-start gap-3.5 ${field.half ? "" : "sm:col-span-2"}`}>
        <input type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span aria-hidden className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-brand-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600 after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
        <span><span className="block font-medium">{field.label}</span>{field.hint && <span className="block text-sm text-muted">{field.hint}</span>}</span>
      </label>
    );
  }

  return (
    <div className={field.half ? "" : "sm:col-span-2"} data-error={error ? "" : undefined} role={grouped ? "group" : undefined} aria-label={grouped ? field.label : undefined}>
      {grouped ? <p className="mb-1.5 font-medium">{field.label}</p> : <label htmlFor={id} className="mb-1.5 block font-medium">{field.label}</label>}
      {field.hint && <p id={`${id}-hint`} className="mb-2.5 text-sm text-muted">{field.hint}</p>}

      {field.type === "text" && <input {...common} value={text} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />}
      {field.type === "number" && <input {...common} value={text} inputMode="numeric" onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ""))} className={inputClass} />}
      {field.type === "textarea" && <textarea {...common} value={text} rows={field.rows ?? 4} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />}
      {field.type === "list" && <textarea {...common} value={(value as string[]).join("\n")} rows={6} onChange={(e) => onChange(e.target.value.split("\n"))} className={inputClass} />}
      {field.type === "select" && (
        <select {...common} value={text} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      {(field.type === "image" || field.type === "video") && (
        <MediaField id={id} kind={field.type} value={text} onChange={onChange} contain={/logo|favicon/i.test(field.name)} dark={field.name === "logoLightUrl"} />
      )}
      {field.type === "rating" && (
        <div className="flex" role="radiogroup" aria-label={field.label}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-1.5 has-focus-visible:rounded has-focus-visible:outline-2 has-focus-visible:outline-brand-600">
              <input type="radio" name={field.name} checked={Number(value) === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${n} star${n > 1 ? "s" : ""}`} />
              <Star className="size-7 text-brand-700" strokeWidth={1.4} fill={n <= Number(value) ? "currentColor" : "none"} />
            </label>
          ))}
        </div>
      )}
      {field.type === "photos" && <PhotosField value={value as PhotoItem[]} onChange={onChange} />}
      {field.type === "itinerary" && <ItineraryField value={value as DayItem[]} errors={errors} onChange={onChange} />}
      {error && <p id={`${id}-error`} className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

type PhotoItem = { url: string; alt: string };
type DayItem = { title: string; description: string; imageUrl: string };

function moved<T>(items: T[], from: number, step: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(from + step, 0, item);
  return next;
}

function RowTools({ index, count, label, onMove, onRemove }: { index: number; count: number; label: string; onMove: (step: number) => void; onRemove: () => void }) {
  const style = "grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-brand-50 hover:text-ink disabled:opacity-30";
  return (
    <div className="flex">
      <button type="button" className={style} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${label} up`}><ArrowUp className="size-4" /></button>
      <button type="button" className={style} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${label} down`}><ArrowDown className="size-4" /></button>
      <button type="button" className={`${style} hover:text-danger`} onClick={onRemove} aria-label={`Remove ${label}`}><Trash2 className="size-4" /></button>
    </div>
  );
}

function PhotosField({ value, onChange }: { value: PhotoItem[]; onChange: (v: PhotoItem[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const added: PhotoItem[] = [];
    try {
      for (const [i, file] of [...files].entries()) {
        setStatus(`Uploading ${i + 1} of ${files.length}`);
        added.push({ url: await uploadFile(file, "image", () => {}), alt: "" });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed.");
    } finally {
      if (added.length) onChange([...value, ...added]);
      setStatus("");
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <ul className="grid gap-3">
        {value.map((photo, i) => (
          <li key={`${photo.url}-${i}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small admin preview of any source */}
            <img src={photo.url} alt="" loading="lazy" className="h-16 w-24 rounded-lg bg-brand-50 object-cover" />
            <input aria-label={`Description of photo ${i + 1}`} value={photo.alt} placeholder="Describe this photo" onChange={(e) => onChange(value.map((p, n) => (n === i ? { ...p, alt: e.target.value } : p)))} className={`${inputClass} min-w-40 flex-1`} />
            <RowTools index={i} count={value.length} label={`photo ${i + 1}`} onMove={(s) => onChange(moved(value, i, s))} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
          </li>
        ))}
      </ul>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void add(e.target.files)} />
      <button type="button" disabled={!!status} onClick={() => input.current?.click()} className={`${quietButton} mt-3`}><Plus className="size-4" />{status || "Add photos"}</button>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

function ItineraryField({ value, errors, onChange }: { value: DayItem[]; errors: Errors; onChange: (v: DayItem[]) => void }) {
  const edit = (i: number, change: Partial<DayItem>) => onChange(value.map((d, n) => (n === i ? { ...d, ...change } : d)));
  return (
    <div>
      <ol className="grid gap-4">
        {value.map((day, i) => (
          <li key={i} className="rounded-xl border border-line p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-brand-700">Day {i + 1}</h3>
              <RowTools index={i} count={value.length} label={`day ${i + 1}`} onMove={(s) => onChange(moved(value, i, s))} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
            </div>
            <div className="grid gap-3">
              <input aria-label={`Day ${i + 1} title`} placeholder="Title, for example Arrive in Zurich" value={day.title} aria-invalid={!!errors[`itinerary.${i}.title`]} onChange={(e) => edit(i, { title: e.target.value })} className={inputClass} />
              <textarea aria-label={`Day ${i + 1} description`} placeholder="What happens on this day?" rows={3} value={day.description} aria-invalid={!!errors[`itinerary.${i}.description`]} onChange={(e) => edit(i, { description: e.target.value })} className={inputClass} />
              {(errors[`itinerary.${i}.title`] || errors[`itinerary.${i}.description`]) && (
                <p data-error className="text-sm text-danger">{errors[`itinerary.${i}.title`] || errors[`itinerary.${i}.description`]}</p>
              )}
              <MediaField kind="image" value={day.imageUrl} onChange={(imageUrl) => edit(i, { imageUrl })} />
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...value, { title: "", description: "", imageUrl: "" }])} className={`${quietButton} mt-4`}><Plus className="size-4" />Add day {value.length + 1}</button>
    </div>
  );
}
