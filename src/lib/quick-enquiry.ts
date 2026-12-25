import { digitsOnly } from "@/lib/format";

/**
 * The homepage enquiry. Nothing is stored: the details are sent to the
 * business WhatsApp number as a ready-to-send message.
 */

export type ServiceId = "air" | "student" | "visitor" | "tour";
export type Values = Record<string, string>;

type FieldBase = {
  name: string;
  label: string;
  required?: boolean;
  /** The field is shown, checked and sent only while this returns true. */
  show?: (v: Values) => boolean;
  /** Takes the full row width on larger screens. */
  wide?: boolean;
  hint?: string;
};
export type Field =
  | (FieldBase & { kind: "text"; placeholder?: string; autoComplete?: string; inputMode?: "tel" | "text" })
  | (FieldBase & { kind: "textarea"; placeholder?: string })
  | (FieldBase & { kind: "select"; options: string[] })
  | (FieldBase & { kind: "choice"; options: string[] })
  | (FieldBase & { kind: "date"; after?: string });

export type Service = { id: ServiceId; title: string; short: string; text: string; fields: Field[]; defaults: Values };

const travellers = ["1", "2", "3", "4", "5", "6", "7", "8", "9+"];
const isOther = (name: string) => (v: Values) => v[name] === "Other";

export const services: Service[] = [
  {
    id: "air",
    title: "Air Ticket",
    short: "Flights",
    text: "Domestic and international flights at the best available fares.",
    defaults: { trip: "One way", travellers: "1", cabin: "Economy" },
    fields: [
      { kind: "choice", name: "trip", label: "Trip type", options: ["One way", "Round trip"], wide: true },
      { kind: "text", name: "from", label: "From (source)", placeholder: "e.g. Ahmedabad", required: true },
      { kind: "text", name: "to", label: "To (destination)", placeholder: "e.g. Toronto", required: true },
      { kind: "date", name: "depart", label: "Departure date", required: true },
      { kind: "date", name: "return", label: "Return date", required: true, after: "depart", show: (v) => v.trip === "Round trip" },
      { kind: "select", name: "travellers", label: "Travellers", options: travellers },
      { kind: "select", name: "cabin", label: "Class", options: ["Economy", "Premium Economy", "Business", "First"] },
    ],
  },
  {
    id: "student",
    title: "Student Visa",
    short: "Study",
    text: "Admission and visa guidance for studying abroad.",
    defaults: { english: "Not taken yet" },
    fields: [
      { kind: "select", name: "country", label: "Country", options: ["Canada", "United Kingdom", "USA", "Australia", "New Zealand", "Ireland", "Germany", "Other"], required: true },
      { kind: "text", name: "countryOther", label: "Which country?", required: true, show: isOther("country") },
      { kind: "select", name: "degree", label: "Last study / degree", options: ["10th (SSC)", "12th (HSC)", "Diploma", "Bachelor's degree", "Master's degree"], required: true },
      { kind: "text", name: "result", label: "Result (marksheet)", placeholder: "e.g. 72% or 7.8 CGPA", required: true },
      { kind: "select", name: "english", label: "English test", options: ["Not taken yet", "IELTS", "PTE", "TOEFL", "Duolingo"] },
      { kind: "text", name: "score", label: "Test score", placeholder: "e.g. 6.5 overall", show: (v) => !!v.english && v.english !== "Not taken yet" },
      { kind: "textarea", name: "details", label: "Any other information", placeholder: "Preferred course, intake, gap years, budget…", wide: true },
    ],
  },
  {
    id: "visitor",
    title: "Visitor Visa",
    short: "Visit",
    text: "Tourist and sponsored visit visas for family and holidays.",
    defaults: { visited: "No", purpose: "Tourist" },
    fields: [
      { kind: "select", name: "country", label: "Country", options: ["USA", "Canada", "United Kingdom", "Schengen (Europe)", "Australia", "New Zealand", "Dubai (UAE)", "Singapore", "Other"], required: true },
      { kind: "text", name: "countryOther", label: "Which country?", required: true, show: isOther("country") },
      { kind: "choice", name: "purpose", label: "Visit type", options: ["Tourist", "Sponsor"] },
      { kind: "text", name: "sponsor", label: "Who is sponsoring?", placeholder: "e.g. Son living in Canada", show: (v) => v.purpose === "Sponsor" },
      { kind: "choice", name: "visited", label: "Visited any other country before?", options: ["Yes", "No"], wide: true },
      { kind: "text", name: "visitedWhere", label: "Which countries?", placeholder: "e.g. Dubai, Thailand", show: (v) => v.visited === "Yes", wide: true },
      { kind: "textarea", name: "details", label: "Any other details", placeholder: "Travel dates, refusals in the past, anything we should know…", wide: true },
    ],
  },
  {
    id: "tour",
    title: "Tour Package",
    short: "Tours",
    text: "Planned holidays across India and around the world.",
    defaults: { scope: "Domestic", travellers: "2" },
    fields: [
      { kind: "choice", name: "scope", label: "Tour type", options: ["Domestic", "International"], wide: true },
      { kind: "text", name: "place", label: "Place name", placeholder: "e.g. Kashmir, Kerala, Goa", required: true, show: (v) => v.scope === "Domestic" },
      { kind: "text", name: "country", label: "Country", placeholder: "e.g. Thailand, Bali, Europe", required: true, show: (v) => v.scope === "International" },
      { kind: "select", name: "travellers", label: "Travellers", options: travellers },
      { kind: "date", name: "planned", label: "Planned date", hint: "Leave empty if not decided yet" },
      { kind: "textarea", name: "details", label: "Description", placeholder: "Number of days, hotel preference, budget…", wide: true },
    ],
  },
];

/** Asked for every service. The visitor's number arrives with the WhatsApp message itself. */
export const contactFields: Field[] = [
  { kind: "text", name: "name", label: "Full name", placeholder: "Your name", autoComplete: "name", required: true, wide: true },
];

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const visibleFields = (service: Service, v: Values) => [...contactFields, ...service.fields].filter((f) => !f.show || f.show(v));

export function validate(service: Service, v: Values) {
  const errors: Record<string, string> = {};
  for (const f of visibleFields(service, v)) {
    const value = (v[f.name] ?? "").trim();
    if (f.required && !value) {
      errors[f.name] = f.kind === "select" ? "Please choose one" : "Please fill this in";
    } else if (f.name === "name" && value.length < 2) {
      errors[f.name] = "Enter your full name";
    } else if (f.kind === "date" && value) {
      if (value < today()) errors[f.name] = "Choose today or a later date";
      else if (f.after && v[f.after] && value < v[f.after]) errors[f.name] = "Must be on or after the departure date";
    }
    if (value.length > 1000) errors[f.name] = "Use 1,000 characters or fewer";
  }
  return errors;
}

const readableDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(y, m - 1, d));
};

/** The ready-to-send WhatsApp link for the business number. */
export function whatsappLink(businessNumber: string, service: Service, v: Values) {
  const fields = visibleFields(service, v).filter((f) => f.name !== "name");
  const lines = [
    `Hello Akshar Consultancy, I would like to enquire about *${service.title}*.`,
    "",
    `*Name:* ${v.name.trim()}`,
    ...fields.map((f) => {
      if (f.name === "countryOther") return "";
      // "Other" is replaced by the country the visitor typed.
      const value = (f.name === "country" && v.country === "Other" ? v.countryOther : v[f.name] ?? "").trim();
      const shown = !value ? (f.kind === "date" ? "Not decided yet" : "") : f.kind === "date" ? readableDate(value) : value;
      return shown ? `*${f.label.replace(/\?$/, "")}:* ${shown}` : "";
    }),
  ].filter((line, i) => line || i === 1);
  return `https://wa.me/${digitsOnly(businessNumber)}?text=${encodeURIComponent(lines.join("\n"))}`;
}
