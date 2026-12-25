"use client";

import { useId, useRef, useState } from "react";
import { submitEnquiry } from "@/app/actions";
import { Button } from "@/components/ui/Button";
import { type EnquiryErrors, type EnquiryInput, enquirySchema, fieldErrors, whatsappUrl } from "@/lib/enquiry";

type Props = { whatsapp: string; packageInfo?: { id: string; name: string } };
type Status = { kind: "idle" | "sending" } | { kind: "done" | "error"; message: string };

const empty: EnquiryInput = { fullName: "", email: "", subject: "", message: "" };

export function ContactForm({ whatsapp, packageInfo }: Props) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const start = { ...empty, subject: packageInfo ? `Enquiry about ${packageInfo.name}` : "" };
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [website, setWebsite] = useState(""); // Hidden from people; only bots fill it in.
  const sending = status.kind === "sending";

  function validate() {
    const result = enquirySchema.safeParse(values);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const found = fieldErrors(result.error) as EnquiryErrors;
    setErrors(found);
    setStatus({ kind: "idle" });
    form.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
    return null;
  }

  /** WhatsApp opens with the message ready. Nothing is sent to our server. */
  function sendWhatsApp() {
    const input = validate();
    if (!input) return;
    // Opened inside the click itself, otherwise browsers block it as a pop-up.
    window.open(whatsappUrl(whatsapp, input, packageInfo?.name), "_blank", "noopener");
    setStatus({ kind: "done", message: "WhatsApp is open in a new tab with your message ready. Press send there to reach us." });
  }
  async function sendEmail() {
    const input = validate();
    if (!input) return;
    setStatus({ kind: "sending" });
    try {
      const result = await submitEnquiry({ ...input, packageId: packageInfo?.id, website });
      if (!result.ok) {
        setErrors((result.fieldErrors ?? {}) as EnquiryErrors);
        setStatus({ kind: "error", message: result.error });
        return;
      }
      setStatus({ kind: "done", message: `Thank you, ${input.fullName.split(" ")[0]}. We have your enquiry and will reply to ${input.email}.` });
      setValues(start);
    } catch {
      setStatus({ kind: "error", message: "Your enquiry was not sent. Check your connection and try again, or use WhatsApp." });
    }
  }
  const field = (name: keyof EnquiryInput) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((all) => ({ ...all, [name]: undefined }));
    },
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    className:
      "w-full rounded-xl border border-line bg-white px-4.5 py-3.5 text-base text-ink transition-colors placeholder:text-muted/70 hover:border-brand-400 focus:border-brand-700 focus:outline-none focus:ring-3 focus:ring-brand-200/70 aria-invalid:border-danger",
  });

  const label = (name: keyof EnquiryInput, text: string, control: React.ReactNode) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="mb-2 block text-[0.9375rem] font-medium">{text}</label>
      {control}
      {errors[name] && <p id={`${id}-${name}-error`} className="mt-2 text-sm text-danger">{errors[name]}</p>}
    </div>
  );

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void sendEmail();
      }}
      className="grid gap-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {label("fullName", "Full Name", <input {...field("fullName")} autoComplete="name" />)}
        {label("email", "Email Address", <input {...field("email")} type="email" autoComplete="email" inputMode="email" />)}
      </div>
      {label("subject", "Subject", <input {...field("subject")} />)}
      {label("message", "Message", <textarea {...field("message")} rows={5} placeholder="Where would you like to go, and when?" />)}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Leave this empty
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <div className="mt-1 flex flex-wrap gap-3">
        <Button type="submit" disabled={sending} className="flex-1 whitespace-nowrap">
          {sending ? "Sending…" : "Send as Email"}
        </Button>
        <Button look="outline" disabled={sending} onClick={sendWhatsApp} className="flex-1 whitespace-nowrap">
          Send via WhatsApp
        </Button>
      </div>
      <div role="status" aria-live="polite">
        {(status.kind === "done" || status.kind === "error") && (
          <p className={`rounded-xl px-5 py-4 text-[0.9375rem] leading-relaxed ${status.kind === "done" ? "bg-brand-100 text-brand-900" : "bg-danger/8 text-danger"}`}>{status.message}</p>
        )}
      </div>
    </form>
  );
}
