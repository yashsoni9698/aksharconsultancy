import Link from "next/link";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getServices } from "@/lib/content";

export async function VisaIntro() {
  const visas = (await getServices()).filter((s) => s.group === "VISA");
  if (!visas.length) return null;
  return (
    <section className="section bg-brand-50">
      <div className="wrap">
        <SectionHeading
          title="Visa help for every kind of journey"
          text="Tourist, business, student or family: our team knows the requirements and guides you through each step."
          action={<ButtonLink href="/visa-services" look="outline">View Visa Services</ButtonLink>}
        />
        <Reveal className="mt-14 lg:mt-20">
          <ul>
            {visas.map((visa) => (
              <li key={visa.id} className="border-t border-brand-700/20 last:border-b">
                <Link href="/visa-services" className="group grid gap-x-10 gap-y-2 py-7 transition-colors duration-500 md:grid-cols-[1fr_1.2fr] md:items-baseline lg:py-9">
                  <h3 className="text-[clamp(1.625rem,1.2rem+1.7vw,2.75rem)] leading-tight tracking-[-0.035em] text-brand-700 transition-transform duration-500 ease-soft md:group-hover:translate-x-4">
                    {visa.title}
                  </h3>
                  <p className="max-w-[34em] text-muted transition-colors duration-500 group-hover:text-ink lg:text-lg">{visa.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
