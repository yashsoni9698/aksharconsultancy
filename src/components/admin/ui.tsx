import Link from "next/link";

export const inputClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-base text-ink transition-colors placeholder:text-muted/60 hover:border-brand-400 focus:border-brand-700 focus:outline-none focus:ring-3 focus:ring-brand-200/60 aria-invalid:border-danger sm:text-[0.9375rem]";

export const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 text-[0.9375rem] font-medium text-white transition-colors hover:bg-brand-900 disabled:opacity-60";

export const quietButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-[0.9375rem] font-medium transition-colors hover:border-brand-400 hover:bg-brand-50 disabled:opacity-60";

export function PageTitle({ title, text, back, children }: { title: string; text?: string; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        {back && <Link href={back.href} className="mb-2 inline-block py-1 text-sm font-medium text-brand-700 hover:underline">Back to {back.label}</Link>}
        <h1 className="text-[1.75rem] leading-tight tracking-[-0.03em]">{title}</h1>
        {text && <p className="mt-2 max-w-[44em] text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}
