import type { Metadata } from "next";
import { ContactSection } from "@/components/contact/ContactSection";
import { PageHero } from "@/components/ui/PageHero";
import { ReviewSlider } from "@/components/reviews/ReviewSlider";
import { getReviews, getSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Email, call, WhatsApp or visit Akshar Consultancy in Nadiad for visa help and tour packages.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, reviews] = await Promise.all([getSettings(), getReviews()]);
  return (
    <>
      <PageHero title="Let's Make Your Next Journey Happen" text="Have a destination in mind or need assistance with your visa? Our team is here to help you." />
      <ContactSection settings={settings} heading={false} />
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
