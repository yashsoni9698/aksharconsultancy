import { Reveal } from "@/components/animations/Reveal";
import type { Settings } from "@/lib/content";
import { digitsOnly, telHref } from "@/lib/format";
import { ContactForm } from "./ContactForm";

export function ContactSection({ settings: s, heading = true }: { settings: Settings; heading?: boolean }) {
  const details: [string, React.ReactNode][] = [
    ["Email", [s.email, s.emailSecondary].filter(Boolean).map((e) => <a key={e} href={`mailto:${e}`} className="break-all">{e}</a>)],
    ["Phone", [s.phone, s.phoneSecondary, s.landline].filter(Boolean).map((p) => <a key={p} href={telHref(p)}>{p}</a>)],
    ["WhatsApp", <a key="wa" href={`https://wa.me/${digitsOnly(s.whatsapp)}`} target="_blank" rel="noopener noreferrer">{s.whatsapp}</a>],
    [
      "Office",
      <span key="office" className="block max-w-80 leading-relaxed">
        {s.address}
        {s.mapsUrl && <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 text-brand-700 underline underline-offset-4">Open in Google Maps</a>}
      </span>,
    ],
  ];
  const mapQuery = s.mapsEmbedQuery || s.address;

  return (
    <section id="contact" className="section">
      <div className="wrap">
        {heading && (
          <Reveal className="max-w-3xl">
            <h2 className="text-title">{"Let's Make Your Next Journey Happen"}</h2>
            <p className="mt-5 max-w-[38em] text-lead text-muted">Have a destination in mind or need assistance with your visa? Our team is here to help you.</p>
          </Reveal>
        )}
        <div className={`grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-24 ${heading ? "mt-14 lg:mt-18" : ""}`}>
          <div className="relative rounded-[18px] bg-brand-50 p-6 sm:p-10">
            <ContactForm whatsapp={s.whatsapp} />
          </div>
          <dl className="self-center">
            {details.map(([term, value]) => (
              <div key={term} className="grid gap-x-4 gap-y-1 border-t border-line py-5 sm:grid-cols-[6.5rem_1fr] sm:py-6 last:border-b">
                <dt className="text-muted">{term}</dt>
                <dd className="[&_a]:block [&_a]:py-0.5 [&_a]:transition-colors [&_a:hover]:text-brand-700">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {mapQuery && (
          <iframe
            title="Map showing the Akshar Consultancy office"
            src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mt-14 h-[24rem] w-full rounded-[18px] border-0 bg-brand-100 lg:mt-20 lg:h-[30rem]"
          />
        )}
      </div>
    </section>
  );
}
