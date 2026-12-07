# RR Revera — Girls' Boutique Catalogue Store

A mobile-first catalogue storefront and phone-friendly admin studio for **RR Revera** (*"Timeless – For Every Occasion"*). Customers browse collections and order directly via **WhatsApp** or **Instagram** (`@rr_revera`), with no cart or online checkout in Phase 1.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, Partial Prerendering / Cache Components)
- **Styling:** Tailwind CSS v4 + Radix UI primitives + Sonner toasts
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Email/Password Auth)
- **Media:** Cloudinary (server-signed direct uploads with client-side compression)
- **Validation:** Zod (server-side validation on all forms and mutations)
- **Deployment:** Vercel

---

## Features

### Public Storefront (`/`, `/collection`, `/collection/[slug]`, `/about`, `/contact`)
- **Mobile-first design (360–430px primary):** Single-column hero with above-the-fold `"Order on WhatsApp"` CTA, slide-in navigation drawer, scroll-aware floating WhatsApp button, `>= 44×44px` touch targets, and `16px+` form inputs.
- **Categories:** `Kurtis`, `T-Shirts & Tops`, `Co-ord Sets`, `Dresses & Frocks`, `Ethnic & Festive` — all visible in a horizontally scrollable row on mobile, with a friendly `"New styles coming soon"` empty state for categories awaiting stock.
- **Collection:** 2-column phone grid, sticky filter/sort bar, bottom-sheet Category + Size (`XS`–`XXL`) + Price sort filters, skeleton loaders, and `"Load more pieces"` pagination.
- **Product Detail:** Swipeable multi-image gallery with two-finger pinch-to-zoom lightbox, `XS`–`XXL` size pills near the top, sticky mobile bottom order bar pre-filled with `"Hi RR Revera, I'd like to order <name> (size <size>)"`, related pieces, and dynamic Open Graph metadata.
- **Contact & Inquiries:** 3-step `"How to Order"` guide, direct WhatsApp / Instagram `@rr_revera` / `rrrevera@gmail.com` links, and a Zod-validated inquiry form with a honeypot spam field.

### Admin Studio (`/admin`)
- Protected by Next.js `src/proxy.ts`, server layout checks, and per-action `requireAdminUser()` verification.
- **Dashboard:** Live counts of published pieces, drafts, categories, and unread inquiries.
- **Products:** Create, edit, delete (with confirmation dialog), instant `Published` / `Featured` switches, multi-select `XS`–`XXL` (+ custom sizes), and multi-image Cloudinary uploads (up to 10 photos, phone camera or gallery, JPG/PNG/WebP/AVIF `<= 5 MB`, client compression, arrow reordering, and one-tap `"Set cover"`).
- **Categories:** Add, rename (auto-updates slug safely), reorder up/down, and delete safely (blocks/prompts moving products to another category first so products are never deleted by accident).
- **Inquiries Inbox:** Filter All / Unread / Read, toggle read state, delete, and reply directly via WhatsApp, phone, or email.

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development (never commit `.env.local`). Add these same variables to **Vercel -> Project Settings -> Environment Variables**:

| Variable Name | Visibility | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (`NEXT_PUBLIC_*`) | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (`NEXT_PUBLIC_*`) | Supabase Publishable key (also supports `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| `SUPABASE_SECRET_KEY` | **Server-only** | Supabase Secret key (also supports `SUPABASE_SERVICE_ROLE_KEY`; never prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public (`NEXT_PUBLIC_*`) | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | **Server-only** | Cloudinary API key for generating upload signatures |
| `CLOUDINARY_API_SECRET` | **Server-only** | Cloudinary API secret for signing & image cleanup |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public (`NEXT_PUBLIC_*`) | Digits only with country code (e.g. `91XXXXXXXXXX`) |
| `NEXT_PUBLIC_SITE_URL` | Public (`NEXT_PUBLIC_*`) | Canonical live HTTPS URL (e.g. `https://your-app.vercel.app`) for `sitemap.xml` & Open Graph |

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase, Cloudinary, and WhatsApp values.

3. **Apply the database migrations & RLS policies:**
   Open **Supabase Dashboard -> SQL Editor** and run in order:
   1. [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql) — creates `categories`, `products`, `product_images`, `inquiries` and enables RLS.
   2. [`supabase/migrations/0002_category_position.sql`](supabase/migrations/0002_category_position.sql) — adds `position` ordering to `categories`.

4. **Create the Admin user:**
   In **Supabase Dashboard -> Authentication -> Users**, click **Add user -> Create new user** (email + strong password, check **Auto Confirm User**). Keep **Allow new users to sign up** disabled in **Authentication -> Sign In / Providers** so only admin accounts you create can sign in at `/admin/login`.

5. **Seed sample garments (idempotent, never deletes):**
   ```bash
   npm run seed
   ```

6. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

---

## Deploying to Vercel (`https://github.com/prasadpankaj319/RR-Revera`)

### 1. Push Backup Branch & Replace `main` on GitHub
*(Keep `.env.local` out of Git — verify `git status` never shows `.env.local`.)*

```bash
# Push backup of the old Express + MongoDB code first
git push -u origin old-express-version

# Push the new Next.js site as the latest commit on main (fast-forward, no force-push)
git push origin main
```

### 2. Set Up Vercel (New Project vs. Existing Project)

Check [vercel.com/dashboard](https://vercel.com/dashboard) to see if an older project is already connected to `prasadpankaj319/RR-Revera`:

* **Recommended — Option A (Create a New Vercel Project):**
  1. Click **Add New... -> Project** and import `prasadpankaj319/RR-Revera`.
  2. Keep **Framework Preset: `Next.js`**, **Root Directory: `./`**, **Build Command: `npm run build`**, **Install Command: `npm install`**, and **Node.js Version: `22.x`** (or `20.x+`).
  3. Add all 8 environment variables from the table above under **Environment Variables**.
  4. Click **Deploy**. (If your old project used a custom domain, move the domain to the new project after verifying it works, then disconnect/delete the old Express project.)

* **Option B (Reuse an Existing Vercel Project):**
  1. Open the old project -> **Settings -> Build and Deployment**:
     - Set **Framework Preset** to **Next.js**.
     - Turn **OFF** any custom overrides for **Build Command**, **Output Directory**, or **Install Command** (let Next.js defaults apply).
     - Set **Node.js Version** to **22.x** (or **20.x+**).
  2. Go to **Settings -> Environment Variables**: delete all old Express/MongoDB variables (`MONGODB_URI`, `SESSION_SECRET`, etc.) and add the 8 new variables above.
  3. Go to **Deployments** and trigger a fresh deploy (or push `main`).

### 3. Configure Supabase URL Settings After Deployment
Once Vercel gives you your live URL (e.g. `https://rr-revera.vercel.app`):
1. Open **Supabase Dashboard -> Authentication -> URL Configuration**.
2. Set **Site URL** to your live production URL (`https://rr-revera.vercel.app`).
3. Under **Redirect URLs**, add:
   - `https://rr-revera.vercel.app/**`
   - `http://localhost:3000/**`
4. Click **Save**.

### 4. Cloudinary Image Domains (`next.config.ts`)
[`next.config.ts`](next.config.ts) already allows `https://res.cloudinary.com` under `images.remotePatterns`. If you ever add a custom Cloudinary CDN domain, add an entry to `images.remotePatterns`, commit, and push to redeploy.

---

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Production build + TypeScript check
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run seed` — Idempotently upload reference photos to Cloudinary and seed sample products
