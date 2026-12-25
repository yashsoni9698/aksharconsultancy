import { Reveal } from "@/components/animations/Reveal";

export function SectionHeading({ title, text, action, className = "" }: { title: string; text?: string; action?: React.ReactNode; className?: string }) {
  return (
    <Reveal className={`flex flex-wrap items-end justify-between gap-x-12 gap-y-7 ${className}`}>
      <div className="max-w-3xl">
        <h2 className="text-title">{title}</h2>
        {text && <p className="mt-5 max-w-[38em] text-lead text-muted">{text}</p>}
      </div>
      {action}
    </Reveal>
  );
}
