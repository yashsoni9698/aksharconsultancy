import type { MetadataRoute } from "next";
import { getPackages } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/visa-services", "/packages", "/visa-success", "/team", "/contact"];
  const packages = (await getPackages()).filter((p) => !p.isSample);
  return [...pages, ...packages.map((p) => `/packages/${p.slug}`)].map((path) => ({ url: `${siteUrl}${path}` }));
}
