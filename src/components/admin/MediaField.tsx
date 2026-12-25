"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "@/components/media/Photo";
import { uploadFile } from "./upload";
import { inputClass } from "./ui";

const accept = { image: "image/jpeg,image/png,image/webp,image/avif", video: "video/mp4,video/webm" };

type Props = { id?: string; kind: "image" | "video"; value: string; onChange: (url: string) => void; contain?: boolean; dark?: boolean };

export function MediaField({ id, kind, value, onChange, contain, dark }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function choose(file?: File) {
    if (!file) return;
    setError("");
    setProgress(0);
    try {
      onChange(await uploadFile(file, kind, setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div
      className="flex flex-wrap gap-5"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void choose(e.dataTransfer.files[0]);
      }}
    >
      <div className={`relative aspect-[4/3] w-52 shrink-0 overflow-hidden rounded-xl ${dark ? "bg-brand-700" : "border border-line bg-brand-50"}`}>
        {value && kind === "image" && <Photo key={value} src={value} alt="Current image" sizes="208px" fit={contain ? "contain" : "cover"} />}
        {value && kind === "video" && <video key={value} src={value} muted playsInline controls preload="metadata" className="size-full object-cover" />}
        {!value && <ImagePlus className="absolute inset-0 m-auto size-7 text-brand-400" strokeWidth={1.4} aria-hidden />}
        {progress !== null && (
          <div className="absolute inset-0 grid place-content-center gap-2 bg-white/90 text-center text-sm" role="status">
            {progress < 100 ? `Uploading ${progress}%` : "Preparing file…"}
            <span className="h-1 w-32 overflow-hidden rounded-full bg-brand-100"><span className="block h-full bg-brand-700 transition-[width]" style={{ width: `${progress}%` }} /></span>
          </div>
        )}
      </div>
      <div className="grid min-w-52 flex-1 content-start gap-3">
        <input ref={input} type="file" accept={accept[kind]} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void choose(e.target.files?.[0])} />
        <div className="flex flex-wrap gap-2">
          <button id={id} type="button" disabled={progress !== null} onClick={() => input.current?.click()} className="min-h-11 rounded-lg border border-brand-700/35 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50 disabled:opacity-60">
            {value ? `Change ${kind}` : `Upload ${kind}`}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-muted transition-colors hover:text-danger">
              <Trash2 className="size-4" /> Remove
            </button>
          )}
        </div>
        <details className="text-sm text-muted">
          <summary className="w-fit cursor-pointer py-1">Use a link instead</summary>
          <input aria-label={`${kind} link`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://" className={`${inputClass} mt-2`} />
        </details>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      </div>
    </div>
  );
}
