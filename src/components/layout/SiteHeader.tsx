"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";

const links = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Visa Services", "/visa-services"],
  ["Tour Packages", "/packages"],
  ["Success Stories", "/visa-success"],
  ["Our Team", "/team"],
  ["Contact Us", "/contact"],
] as const;

type Props = { siteName: string; logo: string; logoLight: string };

/** Clear over the dark top of every page, then a blurred white bar once the visitor scrolls. */
export function SiteHeader({ siteName, logo, logoLight }: Props) {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const update = () => setSolid(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const dialog = menu.current;
    if (open) dialog?.showModal();
    else dialog?.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        solid ? "bg-white/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "on-dark"
      }`}
    >
      <div className={`wrap flex items-center justify-between gap-6 transition-[height] duration-500 ${solid ? "h-18" : "h-20 lg:h-24"}`}>
        <div className="flex shrink-0 items-start">
        <Link href="/" className="relative block aspect-[839/388] h-14 shrink-0 lg:h-16" aria-label={`${siteName}, home`}>
          <Image src={logoLight} alt="" fill sizes="296px" loading="eager" unoptimized={!logoLight.startsWith("/")} className={`object-contain object-left transition-opacity duration-500 ${solid ? "opacity-0" : ""}`} />
          <Image src={logo} alt="" fill sizes="296px" loading="eager" unoptimized={!logo.startsWith("/")} className={`object-contain object-left transition-opacity duration-500 ${solid ? "" : "opacity-0"}`} />
        </Link>
        <span aria-hidden className="mt-1.5 text-[0.7rem] leading-none font-medium text-current opacity-80 lg:mt-2">™</span>
        </div>
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex gap-1">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  className={`group relative block px-3.5 py-2.5 text-[0.9375rem] transition-colors duration-500 ${solid ? "text-ink hover:text-brand-700" : "text-white"}`}
                >
                  {label}
                  <span
                    className={`absolute inset-x-3.5 bottom-1.5 h-px origin-left bg-current transition-transform duration-500 ease-soft group-hover:scale-x-100 ${isCurrent(href) ? "" : "scale-x-0"}`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <ButtonLink href="/contact" look={solid ? "brand" : "light"} className="whitespace-nowrap">Plan Your Journey</ButtonLink>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className={`-mr-2 grid size-12 place-items-center rounded-full xl:hidden ${solid ? "text-ink" : "text-white"}`}
          >
            <span className="grid w-6 gap-[7px]" aria-hidden>
              <span className="h-0.5 rounded-full bg-current" />
              <span className="h-0.5 rounded-full bg-current" />
            </span>
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        onClose={() => setOpen(false)}
        aria-label="Menu"
        className="on-dark m-0 h-dvh max-h-none w-full max-w-none bg-brand-800 text-white open:flex open:flex-col"
      >
        <div className="wrap flex h-20 shrink-0 items-center justify-between">
          <span className="relative block h-11 w-29">
            <Image src={logoLight} alt={siteName} fill sizes="296px" unoptimized={!logoLight.startsWith("/")} className="object-contain object-left" />
          </span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="relative grid size-12 place-items-center">
            <span className="absolute h-0.5 w-6 rotate-45 rounded-full bg-current" />
            <span className="absolute h-0.5 w-6 -rotate-45 rounded-full bg-current" />
          </button>
        </div>
        <nav aria-label="Mobile" className="wrap flex-1 overflow-y-auto pt-4 pb-10">
          <ul>
            {links.map(([label, href], i) => (
              <li key={href} className="animate-rise border-b border-white/15" style={{ animationDelay: `${i * 45}ms` }}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  className="block py-4 font-display text-[1.75rem] tracking-tight aria-[current=page]:text-brand-200"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="/contact" look="light" onClick={() => setOpen(false)} className="mt-8 w-full">
            Plan Your Journey
          </ButtonLink>
        </nav>
      </dialog>
    </header>
  );
}
