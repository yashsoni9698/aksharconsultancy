export const REVIEW_CATEGORIES = [
  { value: "AIR_TICKET", label: "Air Ticket" },
  { value: "VISITOR_VISA", label: "Visitor Visa" },
  { value: "INTERNATIONAL_TOUR", label: "International Tour Packages" },
  { value: "OTHER", label: "Other Services" },
] as const;
export const reviewCategoryLabel = (value: string) => REVIEW_CATEGORIES.find((c) => c.value === value)?.label ?? "";
