"use client";

import * as React from "react";
import Link from "next/link";
import { MessageCircle, Check, Sparkles } from "lucide-react";
import { BRAND } from "@/lib/constants";
import {
  buildProductOrderMessage,
  formatInr,
  getWhatsAppUrl,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductWithRelations } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InstagramIcon } from "@/components/ui/icons";
import { ProductGallery } from "@/components/storefront/product-gallery";

interface ProductDetailClientProps {
  product: ProductWithRelations;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [selectedSize, setSelectedSize] = React.useState<string>(
    product.sizes[0] ?? ""
  );

  const whatsappUrl = getWhatsAppUrl(
    buildProductOrderMessage(product.name, selectedSize || undefined)
  );

  return (
    <>
      <div className="mx-auto max-w-6xl pb-24 md:px-6 md:pb-12 md:pt-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-muted md:px-0 md:pb-6 md:pt-0"
        >
          <Link href="/" className="hover:text-plum">
            Home
          </Link>
          <span>/</span>
          <Link href="/collection" className="hover:text-plum">
            Collection
          </Link>
          {product.categories && (
            <>
              <span>/</span>
              <Link
                href={`/collection?category=${encodeURIComponent(product.categories.slug)}`}
                className="hover:text-plum"
              >
                {product.categories.name}
              </Link>
            </>
          )}
        </nav>

        <div className="grid gap-6 md:grid-cols-2 md:gap-10">
          {/* Left: Swipeable gallery with pinch-to-zoom */}
          <ProductGallery
            images={product.product_images}
            productName={product.name}
          />

          {/* Right: Price, Sizes near the top, Order CTA, Description */}
          <div className="space-y-6 px-4 md:px-0">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.categories && (
                  <Badge variant="default">{product.categories.name}</Badge>
                )}
                {product.featured && (
                  <Badge variant="orchid">
                    <Sparkles className="mr-1 h-3 w-3" />
                    Featured
                  </Badge>
                )}
              </div>

              <h1 className="font-display text-3xl font-bold leading-tight text-plum sm:text-4xl">
                {product.name}
              </h1>

              <p className="text-2xl font-bold tabular-nums text-ink">
                {formatInr(product.price_inr)}
              </p>
            </div>

            {/* Interactive size pills near the top */}
            {product.sizes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Select Size
                  </span>
                  {selectedSize && (
                    <span className="text-xs font-semibold text-plum">
                      Selected: {selectedSize}
                    </span>
                  )}
                </div>

                <div
                  role="radiogroup"
                  aria-label="Available sizes"
                  className="flex flex-wrap gap-2"
                >
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedSize(size)}
                        className={cn(
                          "inline-flex min-h-11 min-w-14 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-all",
                          active
                            ? "border-plum bg-plum text-white shadow-xs"
                            : "border-border-soft bg-white text-ink hover:border-plum/50 hover:bg-lilac"
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Desktop inline CTAs (mobile uses sticky bottom bar below) */}
            <div className="hidden flex-col gap-3 pt-1 md:flex sm:flex-row">
              <Button variant="whatsapp" size="lg" className="flex-1" asChild>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-5 w-5" />
                  Order on WhatsApp
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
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

            {/* Description */}
            <div className="space-y-2 border-t border-border-soft pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-plum">
                Details &amp; Craftsmanship
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
                {product.description}
              </p>
            </div>

            {/* Simple ordering promise */}
            <div className="rounded-2xl border border-border-soft bg-lilac/60 p-4 text-xs leading-relaxed text-muted sm:text-sm">
              <p className="font-semibold text-plum">How ordering works</p>
              <p className="mt-1">
                Tap &ldquo;Order on WhatsApp&rdquo; to send your selected size
                directly to our boutique team. We confirm stock, share delivery
                timelines, and arrange dispatch personally.
              </p>
              <Link
                href={`/contact?product=${encodeURIComponent(product.id)}&piece=${encodeURIComponent(product.name)}`}
                className="mt-2 inline-flex min-h-11 items-center font-semibold text-plum underline underline-offset-4 hover:text-orchid"
              >
                Have a sizing question? Send an inquiry
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky bottom order bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-soft bg-white/95 px-4 pt-2.5 shadow-[0_-4px_20px_rgba(31,22,41,0.08)] backdrop-blur-md pb-safe md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Message ${BRAND.instagramHandle} on Instagram`}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border-soft bg-lilac/60 text-plum hover:bg-lilac"
          >
            <InstagramIcon className="h-5 w-5" />
          </a>

          <Button variant="whatsapp" size="lg" className="flex-1" asChild>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" />
              <span>
                Order on WhatsApp
                {selectedSize ? ` · ${selectedSize}` : ""}
              </span>
            </a>
          </Button>
        </div>
      </div>
    </>
  );
}
