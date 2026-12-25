import { Photo } from "@/components/media/Photo";

type Props = { title: string; text?: string; image?: string; imageAlt?: string; children?: React.ReactNode };

/** Dark opening for inner pages, so the clear navbar always has something to sit on. */
export function PageHero({ title, text, image, imageAlt = "", children }: Props) {
  return (
    <section className={`on-dark relative isolate flex flex-col justify-end overflow-hidden bg-brand-700 text-white ${image ? "min-h-[70svh]" : "min-h-[52svh]"}`}>
      {image && (
        <div className="absolute inset-0 -z-10">
          <Photo src={image} alt={imageAlt} sizes="100vw" priority />
          <div className="absolute inset-0 bg-linear-to-t from-brand-950/85 via-brand-950/30 to-brand-950/50" />
        </div>
      )}
      <div className="wrap pt-40 pb-14 lg:pb-20">
        <h1 className="animate-rise max-w-[14em] text-title lg:text-[clamp(3.5rem,5.4vw,5.25rem)]">{title}</h1>
        {text && <p className="animate-rise mt-6 max-w-[38em] text-lead text-white/88" style={{ animationDelay: "90ms" }}>{text}</p>}
        {children}
      </div>
    </section>
  );
}
