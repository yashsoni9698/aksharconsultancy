import { z } from "zod";
import { slugify } from "@/lib/format";
import { REVIEW_CATEGORIES } from "@/lib/review-categories";

/** Validation for everything the admin panel can save. Runs on the server. */

const text = (max: number, label = "This") => z.string().trim().min(1, `${label} is required`).max(max, `Use ${max} characters or fewer`);
const optional = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer`).default("");

/** Accepts files uploaded here and https links, and nothing that could run as script. */
const isMediaUrl = (value: string) => {
  if (/^\/(media|brand)\/[\w.-]+$/.test(value)) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};
const media = (label: string) => z.string().trim().min(1, `Add ${label}`).max(600).refine(isMediaUrl, "Upload a file, or use a link that starts with https://");
const optionalMedia = z.string().trim().max(600).default("").refine((v) => !v || isMediaUrl(v), "Upload a file, or use a link that starts with https://");
const optionalLink = z
  .string()
  .trim()
  .max(1000)
  .default("")
  .refine((v) => {
    if (!v) return true;
    try {
      return new URL(v).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use a full link that starts with https://");
const list = z
  .array(z.string())
  .default([])
  .transform((items) => items.map((i) => i.trim()).filter(Boolean))
  .pipe(z.array(z.string().max(250, "Use 250 characters or fewer per line")).max(40));

const integer = (min: number, max: number, message: string) => z.coerce.number({ error: message }).int(message).min(min, message).max(max, message);

export const schemas = {
  videos: z.object({
    title: text(80, "Title"),
    description: optional(200),
    headline: optional(80),
    heroText: optional(220),
    videoUrl: media("a video"),
    posterUrl: optionalMedia,
    durationSeconds: integer(4, 60, "Choose between 4 and 60 seconds"),
    isActive: z.boolean().default(true),
  }),
  stories: z.object({
    title: text(100, "Title"),
    description: optional(250),
    imageUrl: media("an image"),
    isActive: z.boolean().default(true),
  }),
  team: z.object({
    name: text(100, "Name"),
    designation: text(100, "Designation"),
    description: optional(400),
    photoUrl: optionalMedia,
    isActive: z.boolean().default(true),
  }),
  reviews: z.object({
    name: text(100, "Customer name"),
    location: optional(100),
    rating: integer(1, 5, "Choose 1 to 5 stars"),
    description: text(1200, "Review"),
    category: z.enum(REVIEW_CATEGORIES.map((c) => c.value) as [string, ...string[]]),
    photoUrl: optionalMedia,
    isActive: z.boolean().default(true),
  }),
  statistics: z.object({
    value: integer(0, 100_000_000, "Enter a whole number"),
    suffix: optional(8),
    label: text(60, "Label"),
    isActive: z.boolean().default(true),
  }),
  services: z.object({
    title: text(100, "Name"),
    summary: optional(300),
    group: z.enum(["VISA", "SERVICE", "SUPPORT"]),
    isActive: z.boolean().default(true),
  }),
  packages: z.object({
    name: text(120, "Package name"),
    slug: z.string().max(100).default("").transform(slugify),
    destination: text(120, "Destination"),
    country: text(80, "Country"),
    days: integer(1, 90, "Enter 1 to 90 days"),
    nights: integer(0, 90, "Enter 0 to 90 nights"),
    priceFrom: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : v), integer(1, 100_000_000, "Enter a price in rupees, without commas").nullable()),
    shortDescription: text(200, "Short description"),
    overview: text(5000, "Overview"),
    importantInfo: optional(4000),
    coverImageUrl: media("a cover image"),
    highlights: list,
    inclusions: list,
    exclusions: list,
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    images: z.array(z.object({ url: media("an image"), alt: optional(200) })).max(30, "Use 30 photos or fewer").default([]),
    itinerary: z.array(z.object({ title: text(150, "Day title"), description: text(2000, "Day description"), imageUrl: optionalMedia })).max(60).default([]),
  }),
} as const;

export const settingsSchema = z.object({
  siteName: text(80, "Website name"),
  logoUrl: media("a logo"),
  logoLightUrl: media("a white logo"),
  faviconUrl: media("a favicon"),
  heroHeadline: text(90, "Headline"),
  heroText: text(300, "Supporting text"),
  seoTitle: text(80, "SEO title"),
  seoDescription: text(320, "SEO description"),
  seoImageUrl: optionalMedia,
  email: z.email("Enter a valid email address"),
  emailSecondary: z.union([z.literal(""), z.email("Enter a valid email address")]).default(""),
  enquiryEmail: z
    .string()
    .transform((v) => v.split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))
    .pipe(
      z
        .array(z.email("Enter valid email addresses, separated by commas"))
        .min(1, "Enter at least one email address")
        .max(10, "Use at most 10 email addresses"),
    )
    .transform((list) => [...new Set(list)].join(", ")),
  phone: text(30, "Contact number"),
  phoneSecondary: optional(30),
  landline: optional(30),
  whatsapp: z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 11, "Include the country code, for example +91 98987 81904"),
  address: text(300, "Office address"),
  mapsUrl: optionalLink,
  mapsEmbedQuery: optional(300),
  facebook: optionalLink,
  instagram: optionalLink,
  youtube: optionalLink,
  linkedin: optionalLink,
  x: optionalLink,
});

export const socialPlatforms = ["facebook", "instagram", "youtube", "linkedin", "x"] as const;

export const aboutSchema = z.object({
  heading: text(100, "Heading"),
  introduction: text(1500, "Company introduction"),
  experience: optional(1500),
  mission: text(600, "Mission"),
  vision: text(600, "Vision"),
  commitment: optional(1000),
  whyChooseUs: list,
  imageUrl: media("an image"),
  imageSecondary: optionalMedia,
});

export const passwordSchema = z.string().min(12, "Use at least 12 characters").max(72, "Use 72 characters or fewer");

