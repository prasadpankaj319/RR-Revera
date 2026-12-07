# RR Revera

**RR Revera** (*"Timeless – For Every Occasion"*) is a mobile-first girls' clothing boutique catalogue and administration studio. Customers browse collections, inspect garment details, and place orders directly via WhatsApp or Instagram (`@rr_revera`), while the store owner manages inventory and customer inquiries from a dedicated mobile-friendly admin panel.

## Main Features

### Public Storefront
- **Home (`/`):** Single-column mobile-first hero with direct WhatsApp ordering, a horizontal swipeable showcase of featured pieces, category quick-links, and brand story highlights.
- **Collection (`/collection`):** Two-column mobile product grid with horizontally scrollable category chips (`Kurtis`, `T-Shirts & Tops`, `Co-ord Sets`, `Dresses & Frocks`, `Ethnic & Festive`), a bottom-sheet filter & sort drawer (category, `XS`–`XXL` sizes, price/newest sorting), loading skeletons, `"New styles coming soon"` empty states, and `"Load more"` pagination.
- **Product Detail (`/collection/[slug]`):** Swipeable multi-image gallery with pinch-to-zoom lightbox, interactive size pills (`XS`–`XXL`), related pieces, and a sticky bottom bar that pre-fills `"Hi RR Revera, I'd like to order <name> (size <size>)"` on WhatsApp alongside an Instagram DM shortcut.
- **Our Story (`/about`):** Editorial brand story and craftsmanship pillars.
- **Contact (`/contact`):** Three-step *"How to Order"* guide, direct WhatsApp / Instagram / email links, and a validated customer inquiry form with spam protection.
- **SEO:** Per-page metadata and Open Graph tags, dynamic XML sitemap (`/sitemap.xml`), and `/robots.txt`.

### Admin Panel (`/admin`)
- **Authentication:** Protected admin routes and server actions backed by email/password authentication.
- **Overview (`/admin`):** Live counts for published pieces, drafts, categories, and unread inquiries.
- **Products (`/admin/products`):** Create, edit, and delete garments (with confirmation dialogs), toggle published/featured visibility, select sizes (`XS`–`XXL` plus custom sizes), and upload up to 10 photos per piece with client-side compression, reordering, and one-tap cover selection.
- **Categories (`/admin/categories`):** Add, rename (auto-updating URL slugs safely), reorder display priority, and safely delete categories (blocking or reassigning linked products so no product is lost).
- **Inquiries Inbox (`/admin/inquiries`):** Filter All / Unread / Read messages, toggle read status, reply directly via WhatsApp, phone, or email, and delete inquiries with confirmation.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives, Lucide icons, Sonner toasts
- **Database & Auth:** Supabase (PostgreSQL with Row Level Security, SSR Auth)
- **Media:** Cloudinary (server-signed direct image uploads)
- **Validation:** Zod

## Folder Structure

```text
├── public/
│   └── images/            # Brand logo and hero illustration
├── supabase/
│   └── migrations/        # PostgreSQL schema, indexes, and RLS policies
└── src/
    ├── actions/           # Server Actions for storefront inquiries and admin CRUD
    ├── app/               # App Router pages, API routes, sitemap, robots, and icon
    ├── components/
    │   ├── admin/         # Admin shell, product/category managers, uploader, inbox
    │   ├── layout/        # Navbar, mobile drawer, footer, floating WhatsApp CTA
    │   ├── storefront/    # Product cards, collection filters, zoom gallery, forms
    │   └── ui/            # Reusable UI primitives
    ├── lib/               # Supabase clients, Cloudinary signing, Zod schemas, formatters
    ├── types/             # Shared TypeScript database interfaces
    └── proxy.ts           # Request proxy for session refresh and /admin access control
```
