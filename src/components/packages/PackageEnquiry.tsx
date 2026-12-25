"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ContactForm } from "@/components/contact/ContactForm";
import { Button, type ButtonStyle } from "@/components/ui/Button";

type Props = { pkg: { id: string; name: string }; whatsapp: string; look?: ButtonStyle; className?: string };

export function PackageEnquiry({ pkg, whatsapp, look, className }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <Button look={look} className={className} onClick={() => setOpen(true)}>Enquire About This Package</Button>
      {open && (
        <dialog
          ref={dialog}
          onClose={() => setOpen(false)}
          onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
          aria-labelledby="enquiry-title"
          className="m-auto max-h-[92dvh] w-[min(42rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-white text-left text-ink"
        >
          <div className="animate-rise relative p-6 sm:p-10" style={{ animationDuration: "0.5s" }}>
            <div className="mb-8 flex items-start justify-between gap-6">
              <div>
                <h2 id="enquiry-title" className="text-heading">Enquire about this package</h2>
                <p className="mt-2 text-muted">Package: <span className="font-medium text-brand-700">{pkg.name}</span></p>
              </div>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close enquiry form" className="-mt-2 -mr-2 grid size-12 shrink-0 place-items-center rounded-full transition-colors hover:bg-brand-100"><X className="size-5" /></button>
            </div>
            <ContactForm whatsapp={whatsapp} packageInfo={pkg} />
          </div>
        </dialog>
      )}
    </>
  );
}
