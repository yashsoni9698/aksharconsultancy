"use client";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="on-dark grid min-h-svh place-content-center gap-7 bg-brand-700 px-6 text-white">
      <h1 className="max-w-[12em] text-title">This page did not load</h1>
      <p className="max-w-[30em] text-lead text-white/88">Something went wrong on our side. Try again in a moment.</p>
      <Button look="light" onClick={reset} className="justify-self-start">Try again</Button>
    </section>
  );
}
