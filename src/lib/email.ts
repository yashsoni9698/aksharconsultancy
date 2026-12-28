import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { emailProvider } from "@/lib/env";

type Mail = { to: string[]; replyTo: string; subject: string; text: string; html: string };

export async function sendMail(mail: Mail): Promise<"SENT" | "FAILED" | "NOT_CONFIGURED"> {
  const provider = emailProvider();
  if (!provider) return "NOT_CONFIGURED";
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || "";
  try {
    if (provider === "resend") {
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from, ...mail });
      if (error) throw new Error(error.message);
    } else {
      const port = Number(process.env.SMTP_PORT || 465);
      await nodemailer
        .createTransport({
          host: process.env.SMTP_HOST,
          port,
          secure: port === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
          connectionTimeout: 10_000,
        })
        .sendMail({ from, ...mail });
    }
    return "SENT";
  } catch (error) {
    console.error("Enquiry email failed:", error instanceof Error ? error.message : error);
    return "FAILED";
  }
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function enquiryMail(e: { fullName: string; email: string; subject: string; message: string; packageName: string }) {
  const rows: [string, string][] = [
    ["Name", e.fullName],
    ["Email", e.email],
    ...(e.packageName ? ([["Package", e.packageName]] as [string, string][]) : []),
    ["Subject", e.subject],
  ];
  return {
    subject: `Website enquiry: ${e.subject}`.replace(/[\r\n]+/g, " "),
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${e.message}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;color:#10282c">
<h2 style="color:#05626b;font-weight:600">New website enquiry</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="color:#55696c">${k}</td><td>${escapeHtml(v)}</td></tr>`)
      .join("")}</table>
<p style="white-space:pre-wrap;line-height:1.6;border-top:1px solid #dceeee;padding-top:16px">${escapeHtml(e.message)}</p>
<p style="color:#55696c;font-size:13px">Reply to this email to answer ${escapeHtml(e.fullName)}.</p></div>`,
  };
}
