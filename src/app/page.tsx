import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/format";
import { getCategories, getFeaturedProducts } from "@/lib/queries/catalog";
import { Button } from "@/components/ui/button";
import { InstagramIcon } from "@/components/ui/icons";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/components/storefront/product-card";

async function FeaturedPiecesSection() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(8),
    getCategories(),
  ]);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-orchid">
              Curated Edit
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-plum md:text-4xl">
              Featured Pieces
            </h2>
          </div>
          <Link
            href="/collection"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-plum hover:text-orchid"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 2}
                className="w-[68vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none"
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-border-soft bg-white p-8 text-center">
            <p className="font-display text-2xl font-semibold text-plum">
              New silhouettes arriving soon
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Our curated girls&apos; pieces are being prepared. Message us on
              WhatsApp or Instagram to preview our latest boutique stock.
            </p>
            <div className="mt-5 flex justify-center">
              <Button variant="whatsapp" asChild>
                <a
                  href={getWhatsAppUrl(
                    "Hi RR Revera, could you share your latest girls' outfits?"
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        )}

        {categories.length > 0 && (
          <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-muted">
              Shop by style:
            </span>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collection?category=${encodeURIComponent(cat.slug)}`}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border-soft bg-white px-4 text-sm font-medium text-plum transition-colors hover:border-plum hover:bg-lilac"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function FeaturedSkeleton() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14">
      <div className="mb-5 flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 rounded-full bg-lilac" />
          <div className="h-8 w-44 rounded-xl bg-lilac" />
        </div>
      </div>
      <div className="-mx-4 flex gap-3.5 overflow-hidden px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:px-0 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <ProductCardSkeleton
            key={i}
            className="w-[68vw] max-w-[260px] shrink-0 md:w-auto md:max-w-none"
          />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* 1. Mobile-first one-column hero */}
      <section className="px-4 pb-6 pt-4 md:px-6 md:pb-10 md:pt-10">
        <div className="mx-auto grid max-w-6xl items-center gap-5 md:grid-cols-[1.08fr_0.92fr] md:gap-10">
          <div className="order-1 min-w-0 md:order-2">
            <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-3xl border border-border-soft bg-white p-2.5 shadow-sm sm:max-w-[260px] md:max-w-[420px] md:p-3">
              <Image
                src="/images/hero-illustration.png"
                alt="RR Revera boutique fashion illustration"
                fill
                priority
                sizes="(max-width: 768px) 220px, 420px"
                className="object-contain p-2"
              />
            </div>
          </div>

          <div className="order-2 min-w-0 space-y-4 text-center md:order-1 md:space-y-6 md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lilac px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-plum">
              <Sparkles className="h-3.5 w-3.5 text-orchid" />
              {BRAND.subtitle}
            </span>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-plum sm:text-5xl lg:text-6xl">
              {BRAND.tagline}
            </h1>

            <p className="mx-auto max-w-md text-base leading-relaxed text-muted md:mx-0 md:text-lg">
              Curated dresses, festive gowns, and everyday silhouettes designed
              with soft fabrics and delicate details for little girls.
            </p>

            <div className="flex flex-col flex-wrap gap-3 pt-1 sm:flex-row sm:justify-center md:justify-start">
              <Button
                variant="whatsapp"
                size="lg"
                className="w-full sm:w-auto"
                asChild
              >
                <a
                  href={getWhatsAppUrl(
                    "Hi RR Revera, I'd like to explore and order from your collection."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-5 w-5" />
                  Order on WhatsApp
                </a>
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
                asChild
              >
                <Link href="/collection">
                  Browse Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Horizontal swipe row of Featured Pieces (DB-backed) */}
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedPiecesSection />
      </Suspense>

      {/* 3. Short Brand Story */}
      <section className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
        <div className="rounded-3xl border border-border-soft bg-lilac/70 p-6 sm:p-8 md:flex md:items-center md:justify-between md:gap-10 md:p-10">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-orchid">
              Our Story
            </p>
            <h2 className="font-display text-3xl font-bold text-plum md:text-4xl">
              Crafted for twirls, celebrations &amp; gentle comfort
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              At RR Revera, every garment balances heirloom charm with breathable
              comfort so girls feel effortless at birthday parties, festive
              gatherings, and sunlit weekends alike.
            </p>
          </div>
          <div className="mt-5 shrink-0 md:mt-0">
            <Button variant="primary" size="lg" className="w-full md:w-auto" asChild>
              <Link href="/about">
                Read Our Story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Final Boutique CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:px-6 md:pb-20">
        <div className="rounded-3xl bg-plum px-6 py-9 text-center text-white shadow-md sm:px-10 md:py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-lilac/80">
            Personal Styling &amp; Direct Orders
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Need sizing help or custom recommendations?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-lilac/90 sm:text-base">
            Send us a message with your preferred size or occasion and
            we&apos;ll help you pick the perfect fit.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="whatsapp" size="lg" asChild>
              <a
                href={getWhatsAppUrl(
                  "Hi RR Revera, could you help me pick a dress size and style?"
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-5 w-5" />
                Message on WhatsApp
              </a>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="border-white/20 bg-white text-plum hover:bg-lilac"
              asChild
            >
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon className="h-4 w-4" />
                DM {BRAND.instagramHandle}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
