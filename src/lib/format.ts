export function formatPrice(price: number | null) {
  if (price === null) return "Price on request";
  return `₹${new Intl.NumberFormat("en-IN").format(price)}`;
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const formatDuration = (days: number, nights: number) => `${count(days, "day")}, ${count(nights, "night")}`;

export const formatPlace = (destination: string, country: string) =>
  destination === country || !country ? destination || country : `${destination}, ${country}`;

export const digitsOnly = (phone: string) => phone.replace(/\D/g, "");

export const telHref = (phone: string) => `tel:${phone.trim().startsWith("+") ? "+" : ""}${digitsOnly(phone)}`;

export const formatDateTime = (date: Date) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date);

export const slugify = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
