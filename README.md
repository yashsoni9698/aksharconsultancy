# Akshar Consultancy website

Public website and admin panel for Akshar Consultancy. Built with Next.js, TypeScript, Tailwind CSS, Framer Motion, GSAP, Prisma and PostgreSQL.

## Run it on your computer

You need Node.js 22 and PostgreSQL. With Docker installed, `docker compose up -d` starts a database for you.

1. Install packages: `npm install`
2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL`. For the Docker database, use `postgresql://akshar:akshar@localhost:5432/akshar`
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 or more characters)
3. Create the Prisma client: `npm run db:generate`
4. Create the tables: `npm run db:deploy`
5. Add the starting content and your admin account: `npm run db:seed`
6. Start the site: `npm run dev`

Open http://localhost:3000 for the website and http://localhost:3000/admin/login for the admin panel.

The seed only fills empty tables, so running it again never overwrites your content.

## Before you launch

The admin dashboard keeps this list up to date for you.

- **Sample packages.** All eight packages, including prices and itineraries, are examples. They show a "Sample package" label and stay out of Google until you edit them. Saving an edit removes the label, so correct the price first.
- **Visa success images.** Replace the eight sample images. Get each client's permission, and cover passport and visa numbers.
- **Homepage videos.** The four clips are stock footage loaded from mixkit.co. Upload your own in Admin > Homepage videos.
- **Team photos.** Initials are shown until you upload portraits.
- **Reviews.** None are included. The section and its footer link appear when you add a real one.
- **Social links.** Icons appear in the footer once you add links in Admin > Website settings.

## Email

Enquiries are always saved in the admin panel. To also receive them by email, set up one option in `.env`:

- **Resend:** create an account, verify your domain, then set `RESEND_API_KEY` and `EMAIL_FROM`.
- **Gmail or other SMTP:** set `SMTP_HOST` (`smtp.gmail.com`), `SMTP_PORT` (`465`), `SMTP_USER` and `SMTP_PASSWORD`. Gmail needs an app password, not your normal one.

Change the receiving inbox in Admin > Website settings > Send enquiries to.

## Go live

This is a Node.js application, so basic PHP shared hosting cannot run it.

**Vercel with a hosted database**
1. Create a PostgreSQL database, for example on Neon or Supabase.
2. Create a Cloudinary account. It is required here, because Vercel does not keep uploaded files.
3. Import the project and add every value from `.env.example`. Set `SITE_URL` to your real `https://` address and `APP_SECRET` to random text (`openssl rand -hex 32`).
4. From your computer, with `DATABASE_URL` pointing at the live database, run `npm run db:deploy` and `npm run db:seed`.

**Your own server (VPS)**
1. Fill in `.env`, then run `npm ci`, `npm run build`, `npm run db:deploy`, `npm run db:seed` and `npm start`.
2. Keep it running with a process manager such as PM2, behind Nginx with HTTPS. Allow uploads of 200 MB (`client_max_body_size 200m;`) and pass the visitor's address with `X-Forwarded-For`.
3. Uploads are saved in `storage/uploads` unless Cloudinary is set up. Back up that folder and the database.

`SITE_URL` must start with `https://` in production. It also makes the admin cookie secure.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start for development |
| `npm run build`, `npm start` | Build and run for production |
| `npm run db:migrate` | Create a migration after changing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply migrations to a database |
| `npm run db:seed` | Add starting content to empty tables |
| `npm run db:studio` | Browse the database |
| `npm run admin:password` | Reset a forgotten admin password, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` |
| `npm run typecheck`, `npm run lint` | Check the code |

## Where things are

```
prisma/              Database schema, migrations and starting content
src/app/(site)/      Public pages
src/app/admin/       Admin panel pages and server actions
src/app/api/admin/   Upload endpoints
src/components/      Interface, grouped by area
src/lib/admin/       What each content type contains, and its validation rules
src/lib/content.ts   Cached database queries for the public site
src/lib/auth.ts      Sign-in sessions and permission checks
src/app/globals.css  Colours, type sizes and shared motion
public/brand/        Logo and office photo, taken from the brochure
```

To add a field to a content type, change `prisma/schema.prisma`, then `src/lib/admin/schemas.ts` and `src/lib/admin/resources.ts`. The admin form builds itself from those.
