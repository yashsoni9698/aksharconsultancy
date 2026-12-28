import "dotenv/config";
import { writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const visas = [
  ["Student Visa", "For studying abroad, from choosing where to go to preparing your application."],
  ["Visitor Visa", "For holidays, business trips and visits to family and friends."],
  ["Family Visa", "For joining or bringing together family members who live abroad."],
  ["Immigration Visa", "For permanent and long-term moves, including employment and investor categories."],
  ["Work Visa", "For taking up a job or posting abroad, with help on permits and paperwork."],
];
const others = [
  "OCI Services", "Passport New / Renewal", "Domestic and International Tour Package", "Hotel / Resort Booking", "Insurance",
  "Flight Booking", "PR/TR Visa", "FRRO Services", "Forex Services", "Bank Balance Services",
];
async function main() {
  const old = await db.service.findMany({ where: { group: { in: ["VISA", "SERVICE"] } } });
  const file = `services-backup-${Date.now()}.json`;
  writeFileSync(file, JSON.stringify(old, null, 2));
  console.log(`Backed up ${old.length} services to ${file}`);
  await db.$transaction([
    db.service.deleteMany({ where: { group: { in: ["VISA", "SERVICE"] } } }),
    db.service.createMany({
      data: [
        ...visas.map(([title, summary], order) => ({ title, summary, group: "VISA" as const, order })),
        ...others.map((title, i) => ({ title, group: "SERVICE" as const, order: visas.length + i })),
      ],
    }),
  ]);
  console.log("Replaced with", await db.service.count({ where: { group: { in: ["VISA", "SERVICE"] } } }), "services");
}
main().finally(() => db.$disconnect());
