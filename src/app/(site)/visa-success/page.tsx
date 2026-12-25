import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { StoriesGrid } from "@/components/gallery/StoriesGrid";
import { PageHero } from "@/components/ui/PageHero";
import { getStories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Visa Success Stories",
  description: "Clients whose visa journeys were guided by Akshar Consultancy.",
  alternates: { canonical: "/visa-success" },
};

export default async function VisaSuccessPage({ searchParams }: { searchParams: Promise<{ image?: string }> }) {
  const [stories, { image }] = await Promise.all([getStories(), searchParams]);
  return (
    <>
      <PageHero title="Visa Success Stories" text="Every successful visa is a new beginning, a new opportunity, and another dream brought to life." />
      <section className="wrap pt-10 pb-[clamp(5rem,9vw,9rem)]">
        <Link href="/#visa-success-stories" className="-ml-1 inline-flex items-center gap-2 py-2.5 font-medium text-brand-700 hover:underline hover:underline-offset-4">
          <ArrowLeft className="size-4.5" strokeWidth={1.8} aria-hidden /> Back to home
        </Link>
        <div className="mt-8">
          {stories.length ? <StoriesGrid stories={stories} openId={image} /> : <p className="text-lead text-muted">Stories will appear here soon.</p>}
        </div>
      </section>
    </>
  );
}
