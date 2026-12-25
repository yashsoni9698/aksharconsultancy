"use client";

import { useRef, useState } from "react";
import type { ActionResult } from "@/app/admin/actions";
import { quietButton } from "./ui";

type Props = { label: React.ReactNode; ariaLabel?: string; title: string; text: string; confirm: string; action: () => Promise<ActionResult>; onDone?: () => void; className?: string };

export function ConfirmButton({ label, ariaLabel, title, text, confirm, action, onDone, className }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button type="button" aria-label={ariaLabel} onClick={() => dialog.current?.showModal()} className={className}>{label}</button>
      <dialog ref={dialog} onClose={() => setError("")} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-white p-7 text-left whitespace-normal text-ink">
        <h2 className="text-xl tracking-[-0.02em]">{title}</h2>
        <p className="mt-2 text-muted">{text}</p>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} className={quietButton}>Cancel</button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const result = await action().catch((): ActionResult => ({ ok: false, error: "Check your connection and try again." }));
              setBusy(false);
              if (!result.ok) return setError(result.error);
              dialog.current?.close();
              onDone?.();
            }}
            className="min-h-11 rounded-lg bg-danger px-5 text-[0.9375rem] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {confirm}
          </button>
        </div>
      </dialog>
    </>
  );
}
