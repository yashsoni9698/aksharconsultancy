import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getServices } from "@/lib/content";
import { ServiceGrid } from "./ServiceGrid";
export async function VisaIntro() {
  const services = (await getServices()).filter((s) => s.group !== "SUPPORT");
  if (!services.length) return null;
  return (
    <section className="section bg-brand-50">
      <div className="wrap">
        <SectionHeading
          title="Our Services"
          text="Visas, travel bookings, documents and travel money, handled by one team that guides you through each step."
          action={<ButtonLink href="/visa-services" look="outline">View All Services</ButtonLink>}
        />
        <ServiceGrid items={services.map(({ id, title, summary }) => ({ id, title, summary }))} />
      </div>
    </section>
  );
}
