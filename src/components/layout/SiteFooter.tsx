import Image from "next/image";
import Link from "next/link";
import { getReviews, getSettings, getSocialLinks } from "@/lib/content";
import { digitsOnly, telHref } from "@/lib/format";
import { SocialIcon } from "./SocialIcon";

export async function SiteFooter() {
  const [s, social, reviews] = await Promise.all([getSettings(), getSocialLinks(), getReviews()]);

  const columns: [string, [string, string][]][] = [
    ["Company", [["About Us", "/about"], ["Our Team", "/team"], ["Contact Us", "/contact"]]],
    [
      "Our Services",
      [
        ["Visa Assistance", "/visa-services"],
        ["Tour Packages", "/packages"],
        ["Study Abroad", "/visa-services#study-abroad"],
        ["Travel Consultation", "/visa-services#travel-consultation"],
      ],
    ],
    [
      "Quick Links",
      [
        ["Home", "/"],
        ["Visa Success Stories", "/visa-success"],
        ...(reviews.length ? ([["Reviews", "/#reviews"]] as [string, string][]) : []),
        ["Contact", "/contact"],
      ],
    ],
  ];

  return (
    <footer className="on-dark relative bg-brand-900 text-white">
      <div className="wrap pt-20 pb-10 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-[0.62fr_2fr] lg:gap-16">
          <div>
            <div className="flex items-start">
              <span className="relative block aspect-[839/388] h-20 shrink-0">
                <Image src={s.logoLightUrl} alt={s.siteName} fill sizes="416px" unoptimized={!s.logoLightUrl.startsWith("/")} className="object-contain object-left" />
              </span>
              <span aria-hidden className="mt-2 text-xs leading-none font-medium text-white/80">™</span>
            </div>
            {social.length > 0 && (
              <ul className="mt-9 -ml-2.5 flex gap-1">
                {social.map((link) => (
                  <li key={link.id}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.siteName} on ${link.platform}`} className="grid size-11 place-items-center rounded-full text-brand-200 transition-colors hover:bg-white/10 hover:text-white">
                      <SocialIcon platform={link.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-[1fr_1.1fr_1.1fr_1.7fr]">
            {columns.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <h2 className="text-base font-semibold">{title}</h2>
                <ul className="mt-4 text-[0.9375rem] text-brand-200">
                  {links.map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="inline-block py-1.5 transition-colors hover:text-white">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="col-span-2 md:col-span-1">
              <h2 className="text-base font-semibold">Contact Information</h2>
              <address className="mt-4 text-[0.9375rem] text-brand-200 not-italic [&_a]:inline-block [&_a]:py-1.5 [&_a]:transition-colors [&_a:hover]:text-white">
                <a href={`mailto:${s.email}`} className="break-all">{s.email}</a>
                <br />
                <a href={telHref(s.phone)}>{s.phone}</a>
                <br />
                <a href={`https://wa.me/${digitsOnly(s.whatsapp)}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp {s.whatsapp}
                </a>
                <p className="max-w-64 pt-1.5 leading-relaxed">{s.address}</p>
              </address>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-3 border-t border-white/15 pt-7 text-center text-sm leading-relaxed text-brand-200 md:grid-cols-3 md:items-center">
          <span aria-hidden className="hidden md:block" />
          <p>All Rights Reserved by Akshar Consultancy</p>
          <p className="md:text-right">
            Website Created by{" "}
            <a href="https://www.sonicreative.work" target="_blank" rel="noopener" className="text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white">
              Soni Creative – Yash Soni
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
