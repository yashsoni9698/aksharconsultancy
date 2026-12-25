import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { can, permissionForPath } from "@/lib/admin/permissions";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { emailProvider } from "@/lib/env";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "@/lib/storage";
import { formatBytes, getUsage, PLAN, type Usage } from "@/lib/usage";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdminPage();
  const [packages, stories, reviews, team, samplePackages, sampleStories, sampleVideos, noPhoto, shownReviews] = await Promise.all([
    db.tourPackage.count(),
    db.visaSuccessImage.count(),
    db.review.count(),
    db.teamMember.count(),
    db.tourPackage.count({ where: { isSample: true, isActive: true } }),
    db.visaSuccessImage.count({ where: { isSample: true, isActive: true } }),
    db.homepageVideo.count({ where: { isSample: true, isActive: true } }),
    db.teamMember.count({ where: { photoUrl: "", isActive: true } }),
    db.review.count({ where: { isActive: true } }),
  ]);

  /** Only show counts and tasks for sections this person can open. */
  const open = (href: string) => {
    const needed = permissionForPath(href);
    return !needed || can(admin, needed);
  };
  const totals = ([
    ["Packages", packages, "/admin/packages"],
    ["Visa success images", stories, "/admin/stories"],
    ["Reviews", reviews, "/admin/reviews"],
    ["Team members", team, "/admin/team"],
  ] as const).filter(([, , href]) => open(href));

  // Hosting usage is for super admins only.
  const usage = admin.role === "SUPER_ADMIN" ? await getUsage() : null;
  const todo = [
    !emailProvider() && ["Email is not set up, so the contact form's Send as Email button cannot deliver enquiries. Send via WhatsApp still works. Ask your developer to add the email settings.", "/admin/settings"],
    samplePackages > 0 && [`${samplePackages} sample packages with example prices are on the website. Edit or delete them.`, "/admin/packages"],
    sampleStories > 0 && [`${sampleStories} sample images are in the visa success gallery. Replace them with real ones.`, "/admin/stories"],
    sampleVideos > 0 && [`${sampleVideos} homepage videos are temporary stock footage.`, "/admin/videos"],
    noPhoto > 0 && [`${noPhoto} team members have no photo yet.`, "/admin/team"],
    shownReviews === 0 && ["No reviews are shown, so the homepage hides that section.", "/admin/reviews"],
  ].filter((t): t is [string, string] => !!t && open(t[1]));

  return (
    <>
      <PageTitle title={`Hello, ${admin.name.split(" ")[0]}`} />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {totals.map(([label, total, href]) => (
          <li key={href}>
            <Link href={href} className="block h-full rounded-2xl bg-white p-5 transition-shadow hover:shadow-[0_0_0_1px_var(--color-brand-400)]">
              <span className="block font-display text-4xl font-medium tracking-[-0.045em] text-brand-700">{total}</span>
              <span className="mt-1.5 block text-[0.9375rem] text-muted">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      {usage && (
        <section className="mt-10">
          <h2 className="text-xl tracking-[-0.02em]">Hosting usage</h2>
          <p className="mt-1 mb-4 text-muted">{PLAN.name}. {PLAN.compute}. Max upload {formatBytes(PLAN.maxUploadBytes)} per file.</p>
          <div className="grid gap-3 md:grid-cols-2">
            <UsageMeter label="Database size" usage={usage.database} />
            <UsageMeter label="File storage" usage={usage.storage} />
          </div>
          {MAX_VIDEO_BYTES > PLAN.maxUploadBytes && (
            <p className="mt-3 text-sm text-muted">
              This site accepts images up to {formatBytes(MAX_IMAGE_BYTES)} and videos up to {formatBytes(MAX_VIDEO_BYTES)}, so videos above {formatBytes(PLAN.maxUploadBytes)} would not fit the plan&apos;s per-file limit.
            </p>
          )}
        </section>
      )}
      {todo.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl tracking-[-0.02em]">Before you launch</h2>
          <ul className="rounded-2xl bg-white px-6">
            {todo.map(([text, href]) => (
              <li key={text} className="flex items-center justify-between gap-6 border-b border-line/70 py-3.5 last:border-0">
                <span>{text}</span>
                <Link href={href} className="shrink-0 py-2 font-medium text-brand-700 hover:underline hover:underline-offset-4">Open</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

    </>
  );
}
function UsageMeter({ label, usage }: { label: string; usage: Usage }) {
  const percent = usage.used === null ? null : Math.min(100, (usage.used / usage.limit) * 100);
  const tone = percent === null ? "" : percent >= 90 ? "bg-danger" : percent >= 75 ? "bg-amber-500" : "bg-brand-700";
  return (
    <div className="rounded-2xl bg-white p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-medium">{label}</h3>
        <span className="text-sm text-muted">{usage.source}</span>
      </div>
      {usage.used === null || percent === null ? (
        <p className="mt-3 text-danger">Could not be read right now.</p>
      ) : (
        <>
          <p className="mt-3">
            <span className="font-display text-3xl font-medium tracking-[-0.04em] text-brand-700">{formatBytes(usage.used)}</span>
            <span className="text-muted"> of {formatBytes(usage.limit)}</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-label={`${label} used`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
            <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(percent, 1)}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted">{percent < 0.1 ? "Less than 0.1" : percent.toFixed(1)}% used{percent >= 90 ? ". Almost full." : percent >= 75 ? ". Getting full." : ""}</p>
        </>
      )}
    </div>
  );
}
