import type { Metadata } from "next";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { getServices } from "@/lib/content";

export const metadata: Metadata = {
  title: "Visa Services",
  description: "Student, visitor, family and immigration visas, work permits, PR, OCI and FRRO services, passports, attestation and travel help in Nadiad.",
  alternates: { canonical: "/visa-services" },
};

export default async function VisaServicesPage() {
  const services = await getServices();
  const inGroup = (group: string) => services.filter((s) => s.group === group);
  const visas = inGroup("VISA");
  const support = inGroup("SUPPORT");
  const others = inGroup("SERVICE");

  return (
    <>
      <PageHero title="Visa and immigration help, from first question to landing" text="Whether you need a tourist, business, student or any other type of visa, we offer efficient and reliable application assistance." />

      {visas.length > 0 && (
        <section className="section" aria-labelledby="visas">
          <div className="wrap">
            <Reveal><h2 id="visas" className="text-title">Visas we help with</h2></Reveal>
            <ul className="mt-14 grid gap-px overflow-hidden rounded-[18px] bg-line sm:grid-cols-2">
              {visas.map((visa) => (
                <li key={visa.id} id={/student/i.test(visa.title) ? "study-abroad" : undefined} className="bg-white p-8 target:bg-brand-50 sm:p-10 lg:p-14">
                  <h3 className="text-[clamp(1.625rem,1.2rem+1.4vw,2.5rem)] leading-tight tracking-[-0.035em] text-brand-700">{visa.title}</h3>
                  <p className="mt-4 max-w-[30em] text-lead text-muted">{visa.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {support.length > 0 && (
        <section id="travel-consultation" className="section bg-brand-50">
          <div className="wrap">
            <Reveal className="max-w-3xl">
              <h2 className="text-title">With you at every stage</h2>
              <p className="mt-5 text-lead text-muted">We provide guidance and support throughout the entire process, before and after you travel.</p>
            </Reveal>
            {/* The dotted route links the stages, as it links the services in the brochure. */}
            <ol className="relative mt-16 grid gap-12 before:absolute before:top-2 before:bottom-10 before:left-[7px] before:border-l-2 before:border-dotted before:border-brand-400 lg:grid-cols-4 lg:gap-8 lg:before:top-[7px] lg:before:right-[12%] lg:before:bottom-auto lg:before:left-2 lg:before:border-t-2 lg:before:border-l-0">
              {support.map((step) => (
                <li key={step.id} className="relative pl-10 lg:pt-10 lg:pl-0">
                  <span aria-hidden className="absolute top-1.5 left-0 size-4 rounded-full bg-brand-700 ring-6 ring-brand-50 lg:top-0" />
                  <h3 className="text-heading">{step.title}</h3>
                  <p className="mt-3 max-w-[24em] leading-relaxed text-muted">{step.summary}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="section" aria-labelledby="other-services">
          <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
            <Reveal>
              <h2 id="other-services" className="text-title">Everything else you need</h2>
              <p className="mt-6 max-w-[26em] text-lead text-muted">Paperwork, bookings and travel money, arranged by the same team.</p>
              <ButtonLink href="/contact" className="mt-9">Talk to Our Experts</ButtonLink>
            </Reveal>
            <ul className="grid gap-x-12 sm:grid-cols-2">
              {others.map((service) => (
                <li key={service.id} className="border-t border-line py-5">
                  <h3 className="font-sans text-lg font-medium tracking-[-0.01em]">{service.title}</h3>
                  {service.summary && <p className="mt-1.5 text-muted">{service.summary}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
