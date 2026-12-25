import type { Metadata } from "next";
import { Reveal } from "@/components/animations/Reveal";
import { PackageCard } from "@/components/packages/PackageCard";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { getPackages } from "@/lib/content";

export const metadata: Metadata = {
  title: "Tour Packages",
  description: "Browse international tour packages from Akshar Consultancy, with day-by-day itineraries, inclusions and starting prices.",
  alternates: { canonical: "/packages" },
};

export default async function PackagesPage() {
  const packages = await getPackages();
  return (
    <>
      <PageHero title="Explore Our Curated Journeys" text="Discover extraordinary destinations and thoughtfully planned travel experiences." image={packages[0]?.coverImageUrl} />
      <section className="section">
        <div className="wrap">
          {packages.length ? (
            <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {packages.map((pkg, i) => (
                <li key={pkg.id}>
                  <Reveal delay={(i % 4) * 0.07} className="h-full"><PackageCard pkg={pkg} sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" /></Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <div className="max-w-xl">
              <h2 className="text-heading">New packages are on the way</h2>
              <p className="mt-3 text-lead text-muted">Tell us where you want to go and we will plan a trip for you.</p>
              <ButtonLink href="/contact" className="mt-7">Plan Your Journey</ButtonLink>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
