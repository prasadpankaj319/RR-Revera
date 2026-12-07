import Link from "next/link";
import Image from "next/image";
import { Mail, MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";
import { BRAND } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/format";

export function Footer() {
  return (
    <footer className="border-t border-border-soft bg-lilac/50 text-ink">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3 md:px-6 md:py-12">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.jpg"
              alt="RR Revera"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full border border-border-soft object-cover"
            />
            <div>
              <p className="font-display text-2xl font-bold text-plum leading-none">
                {BRAND.name}
              </p>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted">
                {BRAND.subtitle}
              </p>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            {BRAND.tagline}. Thoughtfully crafted dresses and boutique silhouettes
            for little girls, ordered directly via WhatsApp or Instagram.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-plum">
            Explore
          </h2>
          <ul className="space-y-1 text-sm">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center text-ink hover:text-plum"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/collection"
                className="inline-flex min-h-11 items-center text-ink hover:text-plum"
              >
                Collection
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center text-ink hover:text-plum"
              >
                Our Story
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center text-ink hover:text-plum"
              >
                Contact &amp; How to Order
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-plum">
            Order &amp; Connect
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={getWhatsAppUrl("Hi RR Revera, I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-ink hover:text-plum"
              >
                <MessageCircle className="h-4 w-4 text-whatsapp" />
                Order on WhatsApp
              </a>
            </li>
            <li>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-ink hover:text-plum"
              >
                <InstagramIcon className="h-4 w-4 text-orchid" />
                Instagram {BRAND.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex min-h-11 items-center gap-2 text-ink hover:text-plum"
              >
                <Mail className="h-4 w-4 text-plum" />
                {BRAND.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border-soft px-4 py-4 text-center text-xs text-muted">
        &copy; 2026 {BRAND.name}. All rights reserved.
      </div>
    </footer>
  );
}
