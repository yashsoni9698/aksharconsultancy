import type { Metadata } from "next";
import { TeamGrid } from "@/components/team/TeamGrid";
import { PageHero } from "@/components/ui/PageHero";
import { getTeam } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Team",
  description: "Meet the visa advisors and travel experts at Akshar Consultancy.",
  alternates: { canonical: "/team" },
};

export default async function TeamPage() {
  const team = await getTeam();
  return (
    <>
      <PageHero title="Meet the People Behind Your Journey" />
      <section className="section">
        <div className="wrap"><TeamGrid members={team} /></div>
      </section>
    </>
  );
}
