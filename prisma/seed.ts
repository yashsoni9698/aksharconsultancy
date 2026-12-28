import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { slugify } from "../src/lib/format";
import { samplePackages, sampleStories } from "./sample-packages";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

/** Safe to run again: it only fills tables that are still empty. */
async function main() {
  await seedAdmin();

  // Company facts below come from the Akshar Consultancy brochure.
  await db.websiteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      siteName: "Akshar Consultancy",
      logoUrl: "/brand/logo.png",
      logoLightUrl: "/brand/logo-white.png",
      faviconUrl: "/brand/icon.png",
      heroHeadline: "Your Journey Begins Beyond Boundaries.",
      heroText:
        "Explore the world, discover new opportunities, and turn your international travel dreams into reality. We're here to guide you at every step.",
      seoTitle: "Akshar Consultancy | Visa, Immigration and Tour Packages in Nadiad",
      seoDescription:
        "Visa assistance, study abroad guidance and international tour packages from Akshar Consultancy in Nadiad, Gujarat. Professional visa and immigration consultant since 2016.",
      seoImageUrl: "/brand/share.jpg",
      email: "aksharconsultancy2017@gmail.com",
      emailSecondary: "aksharconsultancy123@gmail.com",
      enquiryEmail: "akshar.getvisa@yahoo.com, travelwithaksharconsultancy@gmail.com, aksharconsultancy123@gmail.com",
      phone: "+91 98987 81904",
      phoneSecondary: "+91 72078 78720",
      landline: "(0268) 4059946",
      whatsapp: "+91 98987 81904",
      address: "607, 6th Floor, Palladium Plaza, Opp Kheta Talav, Near Mahagujarat Hospital, Nadiad 387001",
      mapsUrl: "https://maps.app.goo.gl/mJQXHJj85ap7UbxA7",
      mapsEmbedQuery: "Palladium Plaza, Kheta Talav, Nadiad, Gujarat 387001",
    },
  });

  await db.aboutUsContent.upsert({
    where: { id: 1 },
    update: {},
    create: {
      heading: "We are your global travel partners",
      introduction:
        "Akshar Consultancy is an immigration, visa and international tourism firm dedicated to providing exceptional services to individuals and businesses seeking to explore the world.",
      experience:
        "We have been a professional visa and immigration consultant since 2016. Our team works across family immigration, employment-based immigration, investor visas and refugee resettlement, with guidance and support throughout the process.",
      mission:
        "To turn your immigration or travel aspirations into reality, with efficient and reliable help from the first conversation to the day you land.",
      vision: "To let our expertise guide you to a world of possibilities.",
      commitment:
        "Expert assistance meets exceptional service. From booking flights and accommodation to arranging tours and activities, our travel experts handle every detail.",
      whyChooseUs: [
        "In-depth knowledge of visa requirements and procedures",
        "Support before you leave and after you land",
        "Visas, flights, hotels, insurance and forex in one place",
        "Travel plans shaped around your preferences",
      ],
      imageUrl: "/brand/office.jpg",
      imageSecondary: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99",
    },
  });

  if (!(await db.statistic.count())) {
    await db.statistic.createMany({
      data: [
        { value: 1000, suffix: "+", label: "Visa Applications Processed", order: 0 },
        { value: 95, suffix: "%", label: "Visa Success Ratio", order: 1 },
        { value: 60, suffix: "+", label: "Countries Covered", order: 2 },
        { value: 1000, suffix: "+", label: "Travel Packages Sold", order: 3 },
      ],
    });
  }

  if (!(await db.service.count())) {
    const visas = [
      ["Student Visa", "For studying abroad, from choosing where to go to preparing your application."],
      ["Visitor Visa", "For holidays, business trips and visits to family and friends."],
      ["Family Visa", "For joining or bringing together family members who live abroad."],
      ["Immigration Visa", "For permanent and long-term moves, including employment and investor categories."],
      ["Work Visa", "For taking up a job or posting abroad, with help on permits and paperwork."],
    ];
    const services = [
      "OCI Services", "Passport New / Renewal", "Domestic and International Tour Package", "Hotel / Resort Booking", "Insurance",
      "Flight Booking", "PR/TR Visa", "FRRO Services", "Forex Services", "Bank Balance Services",
    ];
    const support = [
      ["Counselling", "We talk through your goals and the options open to you."],
      ["Assistance", "We help you prepare documents and complete your application."],
      ["Pre-landing Assistance", "We help you get ready to travel, from tickets to forex and insurance."],
      ["Post-landing Assistance", "We stay in touch and support you after you arrive."],
    ];
    await db.service.createMany({
      data: [
        ...visas.map(([title, summary], order) => ({ title, summary, group: "VISA" as const, order })),
        ...services.map((title, order) => ({ title, group: "SERVICE" as const, order })),
        ...support.map(([title, summary], order) => ({ title, summary, group: "SUPPORT" as const, order })),
      ],
    });
  }

  if (!(await db.teamMember.count())) {
    await db.teamMember.createMany({
      data: [
        { name: "Mehul Patel", designation: "Founder", description: "Leads Akshar Consultancy and its work with clients.", order: 0 },
        { name: "Mrs Prachi Patel", designation: "Travel Expert", description: "Plans tours, stays and travel details.", order: 1 },
        { name: "Shrushti Soni", designation: "Visa Advisor & Expert", description: "Guides clients through visa applications.", order: 2 },
        { name: "Yash Soni", designation: "Technical & Graphic Partner", description: "Looks after design and technology.", order: 3 },
      ],
    });
  }

  if (!(await db.homepageVideo.count())) {
    // Temporary footage from mixkit.co. All four are under its Stock Video Free License, which
    // allows commercial use; check the licence first if you swap in other Mixkit clips.
    // Replace it in Admin > Homepage videos.
    const clip = (id: number) => ({
      videoUrl: `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`,
      posterUrl: `https://assets.mixkit.co/videos/${id}/${id}-thumb-720-0.jpg`,
      isSample: true,
    });
    await db.homepageVideo.createMany({
      data: [
        { title: "International visas", description: "Sunset over the wing of a plane", ...clip(4204), order: 0 },
        { title: "Tours and travel", description: "A tropical bay from the air", ...clip(5369), order: 1 },
        { title: "Study abroad", description: "Students walking to their university", ...clip(4519), order: 2 },
        { title: "International experiences", description: "Flying over city lights at dusk", ...clip(3361), order: 3 },
      ],
    });
  }

  if (!(await db.visaSuccessImage.count())) await db.visaSuccessImage.createMany({ data: sampleStories });

  if (!(await db.tourPackage.count())) {
    for (const { data, images, itinerary } of samplePackages) {
      await db.tourPackage.create({
        data: { ...data, slug: slugify(data.name), images: { create: images }, itinerary: { create: itinerary } },
      });
    }
  }

  // Reviews start empty on purpose: the section appears once a real review is added.
  console.log("Seed complete.");
}

async function seedAdmin() {
  if (await db.adminUser.count()) return;
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12 or more characters) in .env, then run the seed again.");
  }
  await db.adminUser.create({
    data: {
      email: ADMIN_EMAIL.trim().toLowerCase(),
      name: ADMIN_NAME || "Administrator",
      role: "SUPER_ADMIN",
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
    },
  });
  console.log(`Created super admin account ${ADMIN_EMAIL}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
