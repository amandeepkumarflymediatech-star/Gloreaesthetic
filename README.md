# Gloreaesthetic

Next.js App Router website for **Glore Aesthetic** (Chestermere, AB) with MySQL persistence, Nodemailer email notifications, and an `/admin` CMS panel.

## Features
- **All Core, Service, Gallery & Blog Pages:** Migrated to Next.js App Router with TypeScript and SEO metadata (`generateMetadata`, `sitemap.xml`, `robots.txt`, JSON-LD).
- **MySQL Integration (`mysql2`):** Stores bookings, slot availability, contact inquiries, dynamic blog posts, dynamic page SEO, and global header/footer scripts (`database/schema.sql`, auto-initialized on first request).
- **Nodemailer Integration:** Sends salon notification and customer confirmation emails on contact and booking submissions.
- **Admin CMS (`/admin`):** Manage blogs (HTML editor + FAQs + per-post SEO), dynamic page SEO across routes, global `<head>` and footer scripts, bookings, and contact inquiries.

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure MySQL, Admin credentials, and SMTP:
   ```bash
   cp .env.example .env.local
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
