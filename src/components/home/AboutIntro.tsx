import { Reveal } from "@/components/animations/Reveal";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { getAbout } from "@/lib/content";

/** Teal panel and sweeping photo edge, taken from the back panel of the brochure. */
export async function AboutIntro() {
  const about = await getAbout();
  return (
    <section className="on-dark relative overflow-hidden bg-brand-700 text-white" aria-labelledby="about-heading">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id="brochure-curve" clipPathUnits="objectBoundingBox">
          <path d="M0 .3 C.2 .19 .4 .1 .6 .035 C.76 -.015 .9 .01 1 .07 V1 H0 Z" />
        </clipPath>
      </svg>
      <div className="grid lg:min-h-[46rem] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="self-center px-[clamp(1.25rem,4vw,4rem)] pt-20 pb-6 lg:py-28 lg:pl-[max(clamp(1.25rem,4vw,4rem),calc((100vw-84rem)/2+4rem))]">
          <Reveal>
            <h2 id="about-heading" className="max-w-[11em] text-title">{about.heading}</h2>
            <p className="mt-7 max-w-[36em] text-lead text-white/90">{about.introduction}</p>
            <ul className="mt-9 grid max-w-xl gap-x-8 gap-y-4 text-[0.9375rem] leading-relaxed text-brand-100 sm:grid-cols-2">
              {about.whyChooseUs.slice(0, 4).map((reason) => (
                <li key={reason} className="border-t border-white/25 pt-4">{reason}</li>
              ))}
            </ul>
            <div className="mt-11 flex flex-wrap gap-3">
              <ButtonLink href="/contact" look="light">{"Let's Plan Your Next Journey"}</ButtonLink>
              <ButtonLink href="/about" look="glass">About Us</ButtonLink>
            </div>
          </Reveal>
        </div>
        <div className="relative min-h-[26rem] sm:min-h-[34rem]">
          <div className="absolute inset-0 bg-white" style={{ clipPath: "url(#brochure-curve)" }} />
          <div className="absolute inset-0 top-3 lg:top-4" style={{ clipPath: "url(#brochure-curve)" }}>
            <Photo src={about.imageUrl} alt="Inside the Akshar Consultancy office" sizes="(min-width: 1024px) 50vw, 100vw" position="35% 60%" />
          </div>
        </div>
      </div>
    </section>
  );
}
