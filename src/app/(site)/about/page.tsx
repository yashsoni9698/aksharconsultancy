import type { Metadata } from "next";
import { MaskReveal, Reveal } from "@/components/animations/Reveal";
import { Statistics } from "@/components/home/Statistics";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { getAbout } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us",
  description: "Akshar Consultancy is a visa, immigration and international tourism firm in Nadiad, Gujarat, working since 2016.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const about = await getAbout();
  return (
    <>
      <PageHero title={about.heading} />

      <section className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <MaskReveal className="relative aspect-[4/3] lg:aspect-[5/5.4]">
            <Photo src={about.imageUrl} alt="Inside the Akshar Consultancy office" sizes="(min-width: 1024px) 50vw, 100vw" position="42% 50%" />
          </MaskReveal>
          <Reveal>
            <h2 className="text-title">Who we are</h2>
            <p className="mt-7 max-w-[36em] text-lead text-muted">{about.introduction}</p>
            <h2 className="mt-12 text-heading">Our experience</h2>
            <p className="mt-4 max-w-[36em] text-lead text-muted">{about.experience}</p>
          </Reveal>
        </div>
      </section>

      <section className="on-dark bg-brand-700 text-white">
        <div className="wrap section grid gap-16 lg:grid-cols-2 lg:gap-24">
          {(
            [
              ["Our mission", about.mission],
              ["Our vision", about.vision],
            ] as const
          ).map(([title, text], i) => (
            <Reveal key={title} delay={i * 0.1}>
              <h2 className="text-lg text-brand-200">{title}</h2>
              <p className="mt-5 max-w-[20em] font-display text-[clamp(1.625rem,1.2rem+1.8vw,2.75rem)] leading-[1.18] tracking-[-0.03em]">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <Reveal>
            <h2 className="text-title">Why choose Akshar Consultancy</h2>
            <p className="mt-7 max-w-[32em] text-lead text-muted">{about.commitment}</p>
          </Reveal>
          <Reveal>
            <ul>
              {about.whyChooseUs.map((reason) => (
                <li key={reason} className="border-t border-line py-7 font-display text-heading font-medium last:border-b">{reason}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <div className="border-t border-line"><Statistics /></div>

      <section className="on-dark relative isolate overflow-hidden bg-brand-800 text-white">
        {about.imageSecondary && (
          <div className="absolute inset-0 -z-10">
            <Photo src={about.imageSecondary} alt="" sizes="100vw" />
            <div className="absolute inset-0 bg-linear-to-t from-brand-950/80 to-brand-950/35" />
          </div>
        )}
        <div className="wrap flex min-h-[34rem] flex-col items-start justify-end py-16 lg:min-h-[42rem] lg:py-24">
          <h2 className="max-w-[12em] text-title">{"Let's Plan Your Next Journey"}</h2>
          <ButtonLink href="/contact" look="light" className="mt-9">Plan Your Journey</ButtonLink>
        </div>
      </section>
    </>
  );
}
