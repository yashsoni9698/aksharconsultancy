import { z } from "zod";
import { digitsOnly } from "@/lib/format";

// The site's security policy forbids code built from strings, which Zod would otherwise try.
z.config({ jitless: true });

/** Used by the form in the browser and again by the server. */
export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100, "Use 100 characters or fewer"),
  email: z.email("Enter an email address like name@example.com").max(200),
  subject: z.string().trim().min(2, "Tell us what this is about").max(150, "Use 150 characters or fewer"),
  message: z.string().trim().min(10, "Add a little more detail, at least 10 characters").max(4000, "Use 4,000 characters or fewer"),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type EnquiryErrors = Partial<Record<keyof EnquiryInput, string>>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message;
  }
  return errors;
}

export function whatsappUrl(number: string, input: EnquiryInput, packageName?: string) {
  const lines = [
    "Hello Akshar Consultancy, I have an enquiry.",
    "",
    `*Name:* ${input.fullName}`,
    `*Email:* ${input.email}`,
    ...(packageName ? [`*Package:* ${packageName}`] : []),
    `*Subject:* ${input.subject}`,
    "",
    input.message,
  ];
  return `https://wa.me/${digitsOnly(number)}?text=${encodeURIComponent(lines.join("\n"))}`;
}
