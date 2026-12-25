import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/animations/Reveal";
import { ItineraryRoute } from "@/components/packages/ItineraryRoute";
import { SampleTag } from "@/components/packages/PackageCard";
import { PackageEnquiry } from "@/components/packages/PackageEnquiry";
import { PackageGallery } from "@/components/packages/PackageGallery";
import { PackageSlider } from "@/components/packages/PackageSlider";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { getPackage, getPackages, getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { digitsOnly, formatDuration, formatPlace, formatPrice } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pkg = await getPackage((await params).slug);
  if (!pkg) return { title: "Package not found" };
  const title = `${pkg.name}: ${formatDuration(pkg.days, pkg.nights)}`;
  return {
    title,
    description: pkg.shortDescription,
    alternates: { canonical: `/packages/${pkg.slug}` },
    openGraph: { title, description: pkg.shortDescription, images: [pkg.coverImageUrl] },
    // Example content should not reach search results.
    robots: pkg.isSample ? { index: false } : undefined,
  };
}

const paragraphs = (text: string) => text.split(/\n+/).map((line) => line.trim()).filter(Boolean);

export default async function PackagePage({ params }: Props) {
  const [pkg, settings, all] = await Promise.all([getPackage((await params).slug), getSettings(), getPackages()]);
  if (!pkg) notFound();
  const others = all.filter((p) => p.id !== pkg.id);
  const enquiry = { pkg: { id: pkg.id, name: pkg.name }, whatsapp: settings.whatsapp };

  return (
    <>
      {!pkg.isSample && (
        <JsonLd
          data={{
            "@type": "TouristTrip",
            name: pkg.name,
            description: pkg.shortDescription,
            image: new URL(pkg.coverImageUrl, siteUrl).href,
            url: `${siteUrl}/packages/${pkg.slug}`,
            provider: { "@type": "TravelAgency", name: settings.siteName, url: siteUrl },
            itinerary: pkg.itinerary.map((d) => ({ "@type": "TouristAttraction", name: d.title })),
            offers: pkg.priceFrom ? { "@type": "Offer", price: pkg.priceFrom, priceCurrency: "INR" } : undefined,
          }}
        />
      )}
      <PageHero title={pkg.name} text={pkg.shortDescription} image={pkg.coverImageUrl} imageAlt={formatPlace(pkg.destination, pkg.country)}>
        {pkg.isSample && <SampleTag className="mt-6 inline-block" />}
      </PageHero>

      <div className="wrap">
        <dl className="grid grid-cols-2 gap-y-7 border-b border-line py-9 lg:grid-cols-4">
          {[
            ["Destination", pkg.destination],
            ["Country", pkg.country],
            ["Duration", formatDuration(pkg.days, pkg.nights)],
            [pkg.priceFrom === null ? "Price" : "Starting price", formatPrice(pkg.priceFrom)],
          ].map(([term, value]) => (
            <div key={term} className="pr-5">
              <dt className="text-sm text-muted">{term}</dt>
              <dd className="mt-1 font-display text-lg font-semibold tracking-tight lg:text-xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {pkg.images.length > 0 && (
        <section className="wrap pt-12 lg:pt-16" aria-label="Photos">
          <PackageGallery images={pkg.images} />
        </section>
      )}

      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-24">
          <div>
            <h2 className="text-title">Overview</h2>
            <div className="mt-7 grid max-w-[42em] gap-5 text-lead text-muted">
              {paragraphs(pkg.overview).map((p) => <p key={p}>{p}</p>)}
            </div>
            {pkg.highlights.length > 0 && (
              <>
                <h2 className="mt-16 text-heading">Highlights</h2>
                <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
                  {pkg.highlights.map((item) => <li key={item} className="border-t border-line py-4 text-[1.0625rem]">{item}</li>)}
                </ul>
              </>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[18px] bg-brand-50 p-7 sm:p-9">
              {pkg.priceFrom !== null && <p className="text-muted">Starting from</p>}
              <p className="mt-1 font-display text-[2.375rem] leading-none font-medium tracking-[-0.045em]">{formatPrice(pkg.priceFrom)}</p>
              {pkg.priceFrom !== null && <p className="mt-2 text-muted">per person</p>}
              <PackageEnquiry {...enquiry} className="mt-8 w-full" />
              <p className="mt-5 text-center text-[0.9375rem] text-muted">
                or message us on{" "}
                <a href={`https://wa.me/${digitsOnly(settings.whatsapp)}?text=${encodeURIComponent(`Hello Akshar Consultancy, I would like to know more about ${pkg.name}.`)}`} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline underline-offset-4">WhatsApp</a>
              </p>
            </div>
          </aside>
        </div>
      </section>

      {pkg.itinerary.length > 0 && (
        <section className="border-t border-line pt-[clamp(5rem,9vw,9rem)]" aria-labelledby="itinerary">
          <div className="wrap">
            <Reveal className="lg:text-center">
              <h2 id="itinerary" className="text-title">Your journey, day by day</h2>
            </Reveal>
            <div className="mt-12 lg:mt-14">
              <ItineraryRoute days={pkg.itinerary} />
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <div className="grid gap-14 border-t border-line pt-14 md:grid-cols-2 lg:gap-24">
            {(
              [
                ["What is included", pkg.inclusions, Check, "text-brand-700"],
                ["What is not included", pkg.exclusions, Minus, "text-muted"],
              ] as const
            ).map(
              ([title, items, Icon, tone]) =>
                items.length > 0 && (
                  <div key={title}>
                    <h2 className="text-heading">{title}</h2>
                    <ul className="mt-6 grid gap-4">
                      {items.map((item) => (
                        <li key={item} className="flex gap-3.5 leading-relaxed"><Icon className={`mt-1 size-4.5 shrink-0 ${tone}`} strokeWidth={2} aria-hidden />{item}</li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
          </div>
          {pkg.importantInfo && (
            <div className="mt-16">
              <h2 className="text-heading">Important information</h2>
              <div className="mt-6 grid max-w-[48em] gap-3 leading-relaxed text-muted">
                {paragraphs(pkg.importantInfo).map((p) => <p key={p}>{p}</p>)}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="on-dark bg-brand-700 text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-9 py-20 lg:py-24">
          <div>
            <h2 className="max-w-[14em] text-title">Ready to plan this trip?</h2>
            <p className="mt-4 text-lead text-white/88">Send your dates and questions. We will reply with a plan and a price.</p>
          </div>
          <PackageEnquiry {...enquiry} look="light" />
        </div>
      </section>

      {others.length > 0 && (
        <section className="section overflow-hidden">
          <div className="wrap"><PackageSlider packages={others} title="More journeys" /></div>
        </section>
      )}
    </>
  );
}
