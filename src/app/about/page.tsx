import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, MessageCircle, Sparkles, Scissors } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Our Story",
  description: `Discover ${BRAND.name} — our story, fabric philosophy, and timeless boutique clothing crafted for girls.`,
  openGraph: {
    title: `Our Story | ${BRAND.name}`,
    description: `Discover ${BRAND.name} — timeless, comfortable, and boutique-crafted girls' clothing.`,
  },
};

const PILLARS = [
  {
    icon: Scissors,
    title: "Thoughtful Craftsmanship",
    description:
      "Delicate embroidery, clean seams, and soft linings chosen so every dress feels as wonderful as it looks.",
  },
  {
    icon: Heart,
    title: "All-Day Comfort",
    description:
      "Breathable cottons, airy tulle, and gentle elastic waists designed for movement, play, and celebrations.",
  },
  {
    icon: Sparkles,
    title: "Personal Boutique Care",
    description:
      "Every order starts with a direct conversation on WhatsApp or Instagram so sizing and styling feel effortless.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 pb-16 md:px-6 md:py-12">
      {/* Editorial Story Header */}
      <section className="grid items-center gap-8 md:grid-cols-[1.1fr_0.9fr] md:gap-12">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-orchid">
            Our Story
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight text-plum sm:text-5xl">
            {BRAND.tagline}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            {BRAND.name} began with a simple wish: to dress little girls in
            pieces that celebrate childhood grace without sacrificing everyday
            comfort.
          </p>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            From sunlit linen sundresses and playful pleated sets to heirloom
            occasion gowns, each silhouette in our curated collection is chosen
            for timeless colour palettes, delicate details, and joyful twirls.
          </p>
        </div>

        <div className="mx-auto w-full max-w-[300px] sm:max-w-[360px]">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border-soft bg-white p-4 shadow-sm">
            <Image
              src="/images/logo.jpg"
              alt="RR Revera boutique crest"
              fill
              sizes="(max-width: 768px) 300px, 360px"
              className="object-contain p-4"
            />
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars */}
      <section className="grid gap-4 sm:grid-cols-3">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="rounded-3xl border border-border-soft bg-white p-6 shadow-xs"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-lilac text-plum">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-plum">
                {pillar.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* CTA Banner */}
      <section className="rounded-3xl border border-border-soft bg-lilac/70 p-6 text-center sm:p-10">
        <h2 className="font-display text-3xl font-bold text-plum sm:text-4xl">
          Ready to explore our latest pieces?
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
          Browse the collection to pick a favourite style, or message us directly
          for personal recommendations.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button variant="primary" size="lg" asChild>
            <Link href="/collection">
              Browse Collection
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="whatsapp" size="lg" asChild>
            <a
              href={getWhatsAppUrl(
                "Hi RR Revera, I'd love styling recommendations from your collection."
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-5 w-5" />
              Order on WhatsApp
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
