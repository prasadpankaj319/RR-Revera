# MASTER PROMPT – paste this into the Antigravity Agent Manager

Build a brand-new website for "RR Revera", a premium girls' clothing brand, from scratch. It is a catalogue store with a database and an admin panel. Customers browse and order by messaging on WhatsApp or Instagram (no cart or payments in Phase 1).

Read AGENTS.md first and follow it. The files in /reference are a starting point, not a strict spec.

## MOBILE FIRST (top priority)
Design and build for a 360–430px phone screen first, then enhance for tablet and desktop. Treat the phone layout as the real product.
- Home: one-column hero with the headline, a big thumb-friendly "Order on WhatsApp" button above the fold, then a horizontal swipe row of featured pieces.
- Collection: 2-column product grid on phones, sticky filter/sort bar, filters in a bottom sheet (not a sidebar), infinite scroll or "load more".
- Product page: swipeable image gallery with pinch-to-zoom, price + size pills near the top, and a sticky bottom bar with "Order on WhatsApp".
- Navigation: compact top bar plus a slide-in menu; a floating WhatsApp button that never covers important content.
- Forms and admin: large inputs (16px+), proper mobile keyboards (tel, email), image upload from the phone camera or gallery.
- Perf: images via next/image with correct sizes, minimal JS, Lighthouse mobile Performance >= 90.

## BRAND & DESIGN (creative freedom)
Keep fixed only: the brand name "RR Revera", the logo, and a purple-led, girly-but-premium identity. Everything else (layout, typography, color shades, spacing, motion, structure, extra sections and features) is yours to improve. Aim for a high-end kids' fashion boutique feel, not a template.
- Study /reference, then propose a design direction (palette from the logo, type pairing, layout ideas) plus 2–3 extra features and why.
- Current site used deep purple #8E44AD, lavender #F4ECF7, fonts Outfit / Playfair Display / Dancing Script. You may change these if you can justify it.
- Treat the 4 product photos as placeholders; the layout must look great with any well-shot photos (portrait or square).
- Use the real logo in the navbar and favicon.

## DATABASE (Supabase, SQL migrations in /supabase/migrations)
- categories(id, name, slug)
- products(id, slug unique, name, description, price_inr integer, category_id, sizes text[], featured boolean, published boolean default true, created_at)
- product_images(id, product_id, url, public_id, position)
- inquiries(id, name, email, phone, message, product_id nullable, created_at, is_read boolean default false)
- RLS: public can SELECT published products/categories/images and INSERT inquiries only. The authenticated admin can do everything.
- Idempotent seed script (never deletes) with the 4 sample items from /reference, uploaded to Cloudinary.

## PUBLIC PAGES
1. Home: hero ("Timeless – For Every Occasion"), featured pieces, short brand story, CTA.
2. Collection: category + size filters, sort by price/newest, skeleton loaders, empty states.
3. Product detail (/collection/[slug]): gallery, name, price, description, sizes, WhatsApp button pre-filled with "Hi RR Revera, I'd like to order <name> (size <size>)", related products.
4. About ("Our Story").
5. Contact: inquiry form saving to the inquiries table (zod validation, honeypot against spam, clear success/error states), WhatsApp, Instagram @rr_revera, rrrevera@gmail.com, and a 3-step "How to order".

## ADMIN (/admin, Supabase Auth login, fully usable on a phone)
Dashboard (counts), products (add/edit/delete, featured/published toggles, multi-image upload to Cloudinary with preview and reorder), categories, inquiries inbox (view, mark read, delete). Confirm dialogs for deletes, toasts, clear errors.

## GLOBAL
SEO metadata + Open Graph per page, sitemap, favicon from the logo, semantic HTML, alt text, visible focus states, next/image everywhere.

## PROCESS (stop after each phase for my approval)
- Phase 1: Plan only. Design direction, mobile layout sketches (described), file structure, DB schema, component list. No code.
- Phase 2: Scaffold, tokens, fonts, layout, Supabase setup, migrations.
- Phase 3: Public pages (Home, Collection, Product detail), phone layout first.
- Phase 4: Admin auth + product/category management + Cloudinary uploads.
- Phase 5: Inquiries (form + inbox), About, Contact, SEO.
- Phase 6: Polish, check at 360/390/768/1280px, accessibility, security review (RLS, secrets, auth), `npm run build`, README with setup + Vercel deploy + env vars.
- Phase 7 (optional extras): wishlist with "send my wishlist on WhatsApp", size guide, new-arrival tags, quick view, testimonials.
After each phase, run the app, take a phone-size browser screenshot, and tell me what you verified.
