import { ClickEffect } from "@/components/animations/ClickEffect";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSettings } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="travel-cursor">
      <ClickEffect />
      <a href="#main" className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-white px-5 py-3 text-brand-800 focus:translate-y-0">
        Skip to content
      </a>
      <SiteHeader siteName={s.siteName} logo={s.logoUrl} logoLight={s.logoLightUrl} />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
