"use client";
import Link from "next/link";
import { m, LazyMotion, domAnimation, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight, Banknote, BookUser, Briefcase, Building2, Globe, GraduationCap, HandCoins, Hotel, IdCard,
  Landmark, MapPinned, Plane, PlaneTakeoff, ShieldCheck, Sparkles, Users,
  type LucideIcon,
} from "lucide-react";
type Item = { id: string; title: string; summary: string };
const ease = [0.22, 0.8, 0.24, 1] as const;
/** Picks an icon from the service name, so services added in Admin still get a sensible one. */
const icons: [RegExp, LucideIcon][] = [
  [/student/i, GraduationCap],
  [/visitor/i, Plane],
  [/family/i, Users],
  [/immigration/i, Globe],
  [/work/i, Briefcase],
  [/oci/i, BookUser],
  [/passport/i, IdCard],
  [/tour|package/i, MapPinned],
  [/hotel|resort/i, Hotel],
  [/insurance/i, ShieldCheck],
  [/flight|air/i, PlaneTakeoff],
  [/pr\s*\/?\s*tr/i, Landmark],
  [/frro/i, Building2],
  [/forex/i, Banknote],
  [/bank|balance/i, HandCoins],
];
/** Shown when a service has no description of its own in Admin. */
const fallbacks: [RegExp, string][] = [
  [/oci/i, "Apply for or renew your Overseas Citizen of India card."],
  [/passport/i, "Fresh passport applications and renewals, with the paperwork checked."],
  [/tour|package/i, "Domestic and international holidays planned around your budget."],
  [/hotel|resort/i, "Hotels and resorts booked at the best available rates."],
  [/insurance/i, "Travel and health cover for you and your family."],
  [/flight|air/i, "Domestic and international tickets at the best available fares."],
  [/pr\s*\/?\s*tr/i, "Permanent and temporary residence applications, start to finish."],
  [/frro/i, "Foreigner registration and related FRRO formalities."],
  [/forex/i, "Foreign currency, forex cards and money transfers."],
  [/bank|balance/i, "Bank balance and funds documentation for your visa file."],
];
const describe = (item: Item) => item.summary || fallbacks.find(([re]) => re.test(item.title))?.[1] || "";
const iconFor = (title: string) => icons.find(([re]) => re.test(title))?.[1] ?? Sparkles;
export function ServiceGrid({ items }: { items: Item[] }) {
  const still = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.ul
        className="mt-8 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4"
        initial={still ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ staggerChildren: 0.06 }}
      >
        {items.map((item, i) => {
          const Icon = iconFor(item.title);
          return (
            <m.li
              key={item.id}
              variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } }}
            >
              <Link
                href="/visa-services"
                className="group relative flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-brand-700/10 bg-white p-4 transition-all duration-500 ease-soft active:bg-brand-50 sm:min-h-44 sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-[18px] sm:p-6 sm:active:bg-white sm:hover:-translate-y-1.5 sm:hover:border-brand-700 sm:hover:shadow-[0_18px_40px_-18px_rgba(5,98,107,0.45)] sm:focus-visible:-translate-y-1.5"
              >
                {/* Fills from the bottom on hover. */}
                <span aria-hidden className="absolute inset-0 hidden origin-bottom scale-y-0 bg-brand-700 transition-transform duration-500 ease-soft sm:block sm:group-hover:scale-y-100" />
                <span className="relative flex shrink-0 items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-brand-50 text-brand-700 transition-colors duration-500 sm:size-12 sm:group-hover:bg-white/15 sm:group-hover:text-white">
                    <Icon className="size-6 transition-transform duration-500 ease-soft sm:group-hover:scale-110" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="hidden text-sm tabular-nums text-brand-400 transition-colors duration-500 sm:block sm:group-hover:text-white/60">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="relative min-w-0 flex-1 sm:mt-auto sm:pt-8">
                  <span className="flex items-center justify-between gap-3 sm:items-end">
                    <h3 className="font-sans text-base leading-snug font-medium tracking-[-0.01em] text-ink transition-colors duration-500 sm:text-lg sm:group-hover:text-white">{item.title}</h3>
                    <ArrowUpRight className="size-5 shrink-0 text-brand-700 transition-all duration-500 ease-soft sm:-translate-x-1 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:translate-y-0 sm:group-hover:text-white sm:group-hover:opacity-100 sm:group-focus-visible:translate-x-0 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100" aria-hidden />
                  </span>
                  {describe(item) && (
                    /* Always visible on mobile (no hover on touch). From sm up it opens on hover or keyboard focus. */
                    <span className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-soft sm:grid-rows-[0fr] sm:group-hover:grid-rows-[1fr] sm:group-focus-visible:grid-rows-[1fr]">
                      <span className="overflow-hidden">
                        <span className="block pt-1 text-sm leading-relaxed text-muted transition-opacity duration-500 sm:pt-2 sm:text-white/80 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">{describe(item)}</span>
                      </span>
                    </span>
                  )}
                </span>
              </Link>
            </m.li>
          );
        })}
      </m.ul>
    </LazyMotion>
  );
}
