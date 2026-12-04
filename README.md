# বৌদ্ধ ছায়াঙ্গন (Bouddho Chayangon)

Official full-stack web platform for **Bouddho Chayangon (বৌদ্ধ ছায়াঙ্গন)** — a Buddhist religious, social, and cultural organization established in 2014 in Chattogram, Bangladesh.

---

## Key Features

- **Bilingual Experience (`বাংলা` / `English`):** Instant language switching across navigation, headings, forms, and content.
- **Sacred Light & Dark Themes:** Warm manuscript-inspired **Lotus Ivory** light mode and **Vesak Night** dark mode with automatic system preference support.
- **Posts, Notices & Vlog Theater:**
  - Categorized community posts, religious articles, photo stories, and notices (`/posts`).
  - Dedicated **Vlog Theater** (`/vlogs`) supporting YouTube embeds, Facebook video embeds, and uploaded videos grouped by series.
  - Member reactions (*সাধু / শ্রদ্ধা / প্রেরণা*), bookmarks, and moderated comments.
- **Executive Committee & Leadership (`/committee`):**
  - Displays Founder Chairman, President (সভাপতি), Vice President (সহ-সভাপতি), General Secretary (সাধারণ সম্পাদক), Wing Secretaries, and organizational wings.
- **Events & Competitions (`/events`):**
  - Event listings (Vandana-Gatha-Sutta competitions, Sanghadana, anniversaries, workshops) with modal registration and generated ticket codes.
- **Member Portal & Digital ID Card (`/dashboard`):**
  - Authenticated member dashboard featuring a printable **Digital Member ID Card** with a scannable **QR code**, saved posts, event tickets, and profile editor.
- **Dynamic Club Member Recruitment & Admin Command Center (`/join` & `/admin`):**
  - Admin can open/close recruitment drives anytime and add, edit, reorder, or hide custom application form fields (`TEXT`, `TEXTAREA`, `EMAIL`, `PHONE`, `SELECT`, `MULTISELECT`, `DATE`, `FILE`, `CHECKBOX`).
  - Applicant review pipeline (`PENDING`, `SHORTLISTED`, `INTERVIEW`, `APPROVED`, `REJECTED`), one-click member approval with automatic Member ID generation, and CSV export.
  - Full Admin control over posts/vlogs (including Facebook cross-post links), committee members, events, and dynamic site settings.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Partial Prerendering), React 19, TypeScript
- **Styling:** Tailwind CSS v4, CSS `light-dark()` color system, `Noto Sans Bengali` & `Noto Serif Bengali`
- **Database & ORM:** Prisma ORM with SQLite (local development) / PostgreSQL (production ready)
- **Authentication:** `jose` (HS256 HTTP-only JWT sessions), `bcryptjs`, Role-Based Access Control (`MEMBER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`)
- **Utilities:** `lucide-react`, `qrcode`

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` and `AUTH_SECRET` in `.env` (plus optional `SEED_ADMIN_PASSWORD` / `SEED_MEMBER_PASSWORD` before seeding).

3. **Initialize the database & seed initial data**
   ```bash
   npx prisma generate
   npx prisma db push
   node prisma/seed.ts
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```text
src/
├── app/
│   ├── admin/          # Admin Command Center (Posts, Form Builder, Applicants, Members, Settings)
│   ├── api/            # REST API routes (Auth, Posts, Events, Recruitment, Members, Upload, Settings)
│   ├── committee/      # Executive Committee & Wings directory
│   ├── dashboard/      # Member Portal & Digital QR ID Card
│   ├── events/         # Events & Competition registration
│   ├── join/           # Dynamic Member Recruitment form
│   ├── posts/          # Publications archive & post detail reader
│   ├── vlogs/          # Vlog Theater
│   ├── login/ & register/
│   └── proxy.ts        # Route protection for /admin and /dashboard
├── components/         # Reusable UI components & Admin panels
└── lib/                # Auth, Prisma client, i18n dictionary, upload & media helpers
prisma/
├── schema.prisma       # Database models
└── seed.ts             # Initial content & campaign seed script
```

---

## Production Deployment Notes

- Update `provider = "postgresql"` in `prisma/schema.prisma` and configure your production PostgreSQL `DATABASE_URL` and strong `AUTH_SECRET`.
- For persistent media uploads in serverless environments, connect an object storage bucket (e.g., Cloudflare R2 or S3).
