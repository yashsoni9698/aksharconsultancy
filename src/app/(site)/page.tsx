import { AboutIntro } from "@/components/home/AboutIntro";
import { Hero } from "@/components/home/Hero";
import { QuickEnquiry } from "@/components/home/QuickEnquiry";
import { Statistics } from "@/components/home/Statistics";
import { VisaIntro } from "@/components/home/VisaIntro";
import { VisaStories } from "@/components/home/VisaStories";
import { ContactSection } from "@/components/contact/ContactSection";
import { PackageScrollRow } from "@/components/packages/PackageScrollRow";
import { ReviewSlider } from "@/components/reviews/ReviewSlider";
import { TeamGrid } from "@/components/team/TeamGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd } from "@/components/ui/JsonLd";
import { getPackages, getReviews, getSettings, getSocialLinks, getTeam, getVideos } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export default async function HomePage() {
  const [settings, videos, packages, reviews, team, social] = await Promise.all([
    getSettings(),
    getVideos(),
    getPackages(),
    getReviews(),
    getTeam(),
    getSocialLinks(),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@type": "TravelAgency",
          name: settings.siteName,
          url: siteUrl,
          logo: new URL(settings.logoUrl, siteUrl).href,
          image: new URL(settings.seoImageUrl || settings.logoUrl, siteUrl).href,
          description: settings.seoDescription,
          email: settings.email,
          telephone: settings.phone,
          address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "IN" },
          hasMap: settings.mapsUrl || undefined,
          sameAs: social.map((s) => s.url),
        }}
      />
      <Hero slides={videos} name={settings.siteName} headline={settings.heroHeadline} text={settings.heroText} />
      <QuickEnquiry whatsapp={settings.whatsapp} />
      <Statistics />
      <VisaIntro />
      <VisaStories />
      {packages.length > 0 && (
        <section id="tour-packages" className="border-t border-line">
          <PackageScrollRow packages={packages} title="Explore Our Curated Journeys" text="Discover extraordinary destinations and thoughtfully planned travel experiences." />
        </section>
      )}
      <AboutIntro />
      {team.length > 0 && (
        <section className="section border-b border-line">
          <div className="wrap">
            <SectionHeading title="Meet the People Behind Your Journey" />
            <div className="mt-14 lg:mt-16">
              <TeamGrid members={team} />
            </div>
          </div>
        </section>
      )}
      <ContactSection settings={settings} />
      {reviews.length > 0 && (
        <section id="reviews" className="section bg-brand-50">
          <div className="wrap">
            <ReviewSlider reviews={reviews} filterable />
          </div>
        </section>
      )}
    </>
  );
}
