import { CountUp } from "@/components/animations/CountUp";
import { Reveal } from "@/components/animations/Reveal";
import { getStatistics } from "@/lib/content";

export async function Statistics() {
  const statistics = await getStatistics();
  if (!statistics.length) return null;
  return (
    <section id="statistics" className="section" aria-label="Our record">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <Reveal className="text-center">
          <h2 className="mx-auto max-w-[12em] font-script text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] leading-[1.15] font-semibold text-brand-700">
            A professional visa and immigration consultant since 2016.
          </h2>
        </Reveal>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-12 lg:gap-y-16">
          {statistics.map((stat, i) => (
            <Reveal key={stat.id} delay={i * 0.08} repeat className="flex flex-col-reverse justify-end border-t border-line pt-5">
              <dt className="mt-3 text-[0.9375rem] text-muted sm:text-base">{stat.label}</dt>
              <dd className="font-display text-[clamp(2.75rem,1rem+6.4vw,6.5rem)] leading-none font-medium tracking-[-0.055em] text-brand-700">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
