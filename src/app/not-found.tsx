import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="on-dark grid min-h-svh place-content-center gap-7 bg-brand-700 px-6 text-white">
      <h1 className="max-w-[10em] text-title">This page is off the map</h1>
      <p className="max-w-[30em] text-lead text-white/88">The link may be old, or the package may no longer be available.</p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/" look="light">Go to Home</ButtonLink>
        <ButtonLink href="/packages" look="glass">See Tour Packages</ButtonLink>
      </div>
    </main>
  );
}
