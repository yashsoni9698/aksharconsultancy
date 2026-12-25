"use client";

import { BarChart3, BriefcaseBusiness, Clapperboard, ExternalLink, Images, Info, KeyRound, LayoutDashboard, LogOut, Menu, MessageSquareQuote, Plane, Settings, Users, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/admin/actions";
import { type Permission, permissionForPath } from "@/lib/admin/permissions";

const groups = [
  [
    ["Dashboard", "/admin/dashboard", LayoutDashboard],
  ],
  [
    ["Tour packages", "/admin/packages", Plane],
    ["Visa success gallery", "/admin/stories", Images],
    ["Reviews", "/admin/reviews", MessageSquareQuote],
    ["Team", "/admin/team", Users],
    ["Services", "/admin/services", BriefcaseBusiness],
  ],
  [
    ["Homepage videos", "/admin/videos", Clapperboard],
    ["Statistics", "/admin/statistics", BarChart3],
    ["About Us", "/admin/about", Info],
    ["Website settings", "/admin/settings", Settings],
    ["Accounts", "/admin/account", KeyRound],
  ],
] as const;

export function AdminShell({ name, allowed, children }: { name: string; allowed: Permission[]; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const item = "flex min-h-11 items-center gap-3.5 rounded-lg px-3.5 text-[0.9375rem] transition-colors";

  return (
    <div className="min-h-svh bg-brand-50 lg:grid lg:grid-cols-[17rem_1fr]">
      <div className="on-dark sticky top-0 z-40 flex h-16 items-center justify-between bg-brand-900 px-5 text-white lg:hidden">
        <span className="font-display font-medium">Akshar admin</span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="admin-menu" aria-label={open ? "Close menu" : "Open menu"} className="-mr-2 grid size-11 place-items-center">{open ? <X /> : <Menu />}</button>
      </div>

      <aside id="admin-menu" className={`on-dark fixed inset-x-0 top-16 bottom-0 z-30 flex-col overflow-y-auto bg-brand-900 p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-svh ${open ? "flex" : "hidden"}`}>
        <Image src="/brand/logo-white.png" alt="Akshar Consultancy" width={839} height={320} sizes="150px" className="mt-2 mb-7 ml-2 hidden w-36 lg:block" />
        <nav aria-label="Admin" className="grid gap-5">
          {groups.map((links) => links.filter(([, href]) => {
            const needed = permissionForPath(href);
            return !needed || allowed.includes(needed);
          })).filter((links) => links.length > 0).map((links, i) => (
            <ul key={i} className="grid gap-0.5 border-white/12 not-first:border-t not-first:pt-5">
              {links
                .map(([label, href, Icon]) => {
                  const current = pathname.startsWith(href);
                  return (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} aria-current={current ? "page" : undefined} className={`${item} ${current ? "bg-white/14" : "text-brand-200 hover:bg-white/7 hover:text-white"}`}>
                        <Icon className="size-4.5" strokeWidth={1.7} aria-hidden />
                        {label}
                        
                      </Link>
                    </li>
                  );
                })}
            </ul>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/12 pt-4">
          <p className="truncate px-3.5 pb-2 text-sm text-brand-200">{name}</p>
          <a href="/" target="_blank" className={`${item} text-brand-200 hover:bg-white/7 hover:text-white`}><ExternalLink className="size-4.5" strokeWidth={1.7} />View website</a>
          <form action={signOut}><button type="submit" className={`${item} w-full text-brand-200 hover:bg-white/7 hover:text-white`}><LogOut className="size-4.5" strokeWidth={1.7} />Sign out</button></form>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-11"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
