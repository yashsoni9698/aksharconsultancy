import { REVIEW_CATEGORIES } from "@/lib/review-categories";
/** Describes each content type once. The list page, form and menu are all built from this. */

export type Field = {
  name: string;
  label: string;
  hint?: string;
  /** Section title shown above this field. */
  section?: string;
  half?: boolean;
} & (
  | { type: "text" | "textarea" | "number" | "image" | "video" | "toggle" | "list" | "photos" | "itinerary" | "rating"; placeholder?: string; rows?: number }
  | { type: "select"; options: { value: string; label: string }[] }
);

export type ResourceKey = "packages" | "stories" | "reviews" | "team" | "videos" | "statistics" | "services";

export type Resource = {
  title: string;
  singular: string;
  intro: string;
  empty: string;
  /** Row fields used in the list. */
  primary: string;
  secondary?: string;
  thumbnail?: string;
  fields: Field[];
  defaults: Record<string, unknown>;
};

const visible = (hint: string): Field => ({ name: "isActive", label: "Show on website", type: "toggle", hint });

export const resources: Record<ResourceKey, Resource> = {
  packages: {
    title: "Tour packages",
    singular: "package",
    intro: "Featured packages come first on the website, then the order below.",
    empty: "Add your first tour package to show it on the website.",
    primary: "name",
    secondary: "country",
    thumbnail: "coverImageUrl",
    defaults: { isActive: true, isFeatured: false, highlights: [], inclusions: [], exclusions: [], images: [], itinerary: [] },
    fields: [
      { name: "name", label: "Package name", type: "text", section: "Basics" },
      { name: "destination", label: "Destination", type: "text", half: true, placeholder: "Lucerne and Interlaken" },
      { name: "country", label: "Country", type: "text", half: true, placeholder: "Switzerland" },
      { name: "days", label: "Days", type: "number", half: true },
      { name: "nights", label: "Nights", type: "number", half: true },
      { name: "priceFrom", label: "Starting price per person (₹)", type: "number", half: true, hint: "Leave empty to show “Price on request”." },
      { name: "slug", label: "Page address", type: "text", half: true, hint: "Leave empty to create it from the name." },
      { name: "shortDescription", label: "Short description", type: "textarea", rows: 2, hint: "Shown on the package card. One sentence works best." },
      { name: "isActive", label: "Active", type: "toggle", half: true, hint: "Inactive packages are hidden from the website." },
      { name: "isFeatured", label: "Featured", type: "toggle", half: true, hint: "Featured packages are listed first." },
      { name: "coverImageUrl", label: "Cover image", type: "image", section: "Photos", hint: "Used at the top of the page and on the card. At least 2000 pixels wide looks best." },
      { name: "images", label: "Gallery", type: "photos", hint: "Add 4 or 5 photos, or more. The first one is shown largest." },
      { name: "overview", label: "Overview", type: "textarea", rows: 6, section: "Details" },
      { name: "highlights", label: "Highlights", type: "list", hint: "One per line." },
      { name: "inclusions", label: "What is included", type: "list", half: true, hint: "One per line." },
      { name: "exclusions", label: "What is not included", type: "list", half: true, hint: "One per line." },
      { name: "importantInfo", label: "Important information", type: "textarea", rows: 5, hint: "Each line becomes its own paragraph." },
      { name: "itinerary", label: "Itinerary", type: "itinerary", section: "Day by day" },
    ],
  },
  stories: {
    title: "Visa success gallery",
    singular: "image",
    intro: "The first five images appear on the homepage. Get each client's permission before you publish their photo or visa.",
    empty: "Upload your first visa success image.",
    primary: "title",
    secondary: "description",
    thumbnail: "imageUrl",
    defaults: { isActive: true },
    fields: [
      { name: "imageUrl", label: "Image", type: "image", hint: "Use a portrait image of 1080 x 1440 px (3:4). Cover passport and visa numbers before uploading." },
      { name: "title", label: "Title (optional)", type: "text", placeholder: "Student visa, Canada" },
      { name: "description", label: "Short description (optional)", type: "textarea", rows: 2 },
      visible("Turn off to hide this image without deleting it."),
    ],
  },
  reviews: {
    title: "Reviews",
    singular: "review",
    intro: "Shown on the homepage and under the map on the Contact page once at least one review is shown.",
    empty: "No reviews yet. Add a real client review and the section will appear on the homepage.",
    primary: "name",
    secondary: "location",
    thumbnail: "photoUrl",
    defaults: { isActive: true, rating: 5, category: "OTHER" },
    fields: [
      { name: "name", label: "Customer name", type: "text", half: true },
      { name: "location", label: "Location", type: "text", half: true, placeholder: "Nadiad, Gujarat" },
      { name: "category", label: "Review type", type: "select", options: REVIEW_CATEGORIES.map(({ value, label }) => ({ value, label })), hint: "Customers can filter reviews by this on the Contact page." },
      { name: "rating", label: "Star rating", type: "rating" },
      { name: "description", label: "Review", type: "textarea", rows: 5, hint: "Use the customer's own words." },
      { name: "photoUrl", label: "Customer photo", type: "image", hint: "Optional." },
      visible("Turn off to hide this review without deleting it."),
    ],
  },
  team: {
    title: "Team",
    singular: "team member",
    intro: "Until a photo is uploaded, the website shows the person's initials.",
    empty: "Add your first team member.",
    primary: "name",
    secondary: "designation",
    thumbnail: "photoUrl",
    defaults: { isActive: true },
    fields: [
      { name: "name", label: "Name", type: "text", half: true },
      { name: "designation", label: "Designation", type: "text", half: true },
      { name: "photoUrl", label: "Photo", type: "image", hint: "A portrait photo, taller than it is wide." },
      { name: "description", label: "Short description", type: "textarea", rows: 3 },
      visible("Turn off to hide this person without deleting them."),
    ],
  },
  videos: {
    title: "Homepage videos",
    singular: "video",
    intro: "These play one after another behind the homepage headline. Three or four work best.",
    empty: "Add a video to bring the homepage to life.",
    primary: "title",
    secondary: "description",
    thumbnail: "posterUrl",
    defaults: { isActive: true, durationSeconds: 10 },
    fields: [
      { name: "videoUrl", label: "Video", type: "video", hint: "MP4, 1280 or 1920 pixels wide, 10 to 20 seconds, ideally under 8 MB. Sound is never played." },
      { name: "posterUrl", label: "Fallback image", type: "image", hint: "Shown while the video loads, and on slow connections. Use a frame from the video." },
      { name: "title", label: "Title", type: "text", half: true, hint: "Shown under the video on the homepage." },
      { name: "durationSeconds", label: "Seconds on screen", type: "number", half: true },
      { name: "headline", label: "Headline", type: "text", hint: "Big text shown while this video plays. Leave empty to use the homepage headline from Settings." },
      { name: "heroText", label: "Paragraph", type: "textarea", rows: 3, hint: "Short text under the headline. Leave empty to use the homepage text from Settings." },
      { name: "description", label: "Description", type: "text", hint: "For your own reference." },
      visible("Turn off to skip this video."),
    ],
  },
  statistics: {
    title: "Statistics",
    singular: "statistic",
    intro: "The numbers that count up below the homepage video. Four work best.",
    empty: "Add a number you are proud of.",
    primary: "label",
    secondary: "display",
    defaults: { isActive: true, suffix: "+" },
    fields: [
      { name: "value", label: "Number", type: "number", half: true },
      { name: "suffix", label: "After the number", type: "text", half: true, placeholder: "+ or %" },
      { name: "label", label: "Label", type: "text" },
      visible("Turn off to hide this number."),
    ],
  },
  services: {
    title: "Services",
    singular: "service",
    intro: "Shown on the Visa Services page. Visa types also appear on the homepage.",
    empty: "Add a service.",
    primary: "title",
    secondary: "groupLabel",
    defaults: { isActive: true, group: "SERVICE" },
    fields: [
      { name: "title", label: "Name", type: "text" },
      {
        name: "group",
        label: "Where it appears",
        type: "select",
        options: [
          { value: "VISA", label: "Visas we help with" },
          { value: "SUPPORT", label: "With you at every stage" },
          { value: "SERVICE", label: "Everything else you need" },
        ],
      },
      { name: "summary", label: "Summary", type: "textarea", rows: 2 },
      visible("Turn off to hide this service."),
    ],
  },
};

export const isResource = (key: string): key is ResourceKey => Object.hasOwn(resources, key);
