import type { Metadata } from "next";
import { saveSettings } from "@/app/admin/actions";
import { RecordForm } from "@/components/admin/RecordForm";
import { PageTitle } from "@/components/admin/ui";
import type { Field } from "@/lib/admin/resources";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Website settings" };

const fields: Field[] = [
  { name: "email", label: "Email address", type: "text", half: true, section: "Contact information" },
  { name: "emailSecondary", label: "Second email", type: "text", half: true },
  { name: "phone", label: "Contact number", type: "text", half: true },
  { name: "phoneSecondary", label: "Second number", type: "text", half: true },
  { name: "landline", label: "Landline", type: "text", half: true },
  { name: "whatsapp", label: "WhatsApp number", type: "text", half: true, placeholder: "+91 98987 81904" },
  { name: "enquiryEmail", label: "Send enquiries to", type: "text", hint: "Inboxes that receive messages from the website forms. Separate several addresses with commas." },
  { name: "address", label: "Office address", type: "textarea", rows: 2 },
  { name: "mapsUrl", label: "Google Maps link", type: "text", hint: "Opens when visitors press “Open in Google Maps”." },
  { name: "mapsEmbedQuery", label: "Place shown on the map", type: "text", hint: "What you would type into Google Maps to find the office. Leave empty to use the address." },
  { name: "facebook", label: "Facebook", type: "text", half: true, section: "Social media", placeholder: "https://facebook.com/…" },
  { name: "instagram", label: "Instagram", type: "text", half: true, placeholder: "https://instagram.com/…" },
  { name: "youtube", label: "YouTube", type: "text", half: true, placeholder: "https://youtube.com/…" },
  { name: "linkedin", label: "LinkedIn", type: "text", half: true, placeholder: "https://linkedin.com/…" },
  { name: "x", label: "X", type: "text", half: true, placeholder: "https://x.com/…" },
  { name: "siteName", label: "Website name", type: "text", section: "Homepage and brand" },
  { name: "heroHeadline", label: "Homepage headline", type: "text" },
  { name: "heroText", label: "Homepage supporting text", type: "textarea", rows: 3 },
  { name: "logoUrl", label: "Logo", type: "image", hint: "For light backgrounds. A PNG with a clear background." },
  { name: "logoLightUrl", label: "White logo", type: "image", hint: "For the video, menu and footer." },
  { name: "faviconUrl", label: "Favicon", type: "image", hint: "The small icon in the browser tab. Use a square image." },
  { name: "seoTitle", label: "SEO title", type: "text", section: "Google and sharing", hint: "The blue link in Google. About 60 characters." },
  { name: "seoDescription", label: "SEO description", type: "textarea", rows: 3, hint: "The text below the link. About 155 characters." },
  { name: "seoImageUrl", label: "Sharing image", type: "image", hint: "Shown when the link is shared on WhatsApp or Facebook. 1200 by 630 pixels." },
];

export default async function SettingsPage() {
  await requireAdminPage("settings");
  const [settings, social] = await Promise.all([db.websiteSettings.findUnique({ where: { id: 1 } }), db.socialMediaLink.findMany()]);
  const source: Record<string, unknown> = { ...settings, ...Object.fromEntries(social.map((s) => [s.platform, s.url])) };
  return (
    <>
      <PageTitle title="Website settings" text="Changes appear on the website as soon as you save." />
      <RecordForm fields={fields} initial={Object.fromEntries(fields.map((f) => [f.name, source[f.name] ?? ""]))} save={saveSettings} />
    </>
  );
}
