import { Suspense } from "react";
import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { InstagramIcon } from "@/components/ui/icons";
import { InquiryForm } from "@/components/storefront/inquiry-form";

export const metadata: Metadata = {
  title: "Contact & How to Order",
  description: `Order from ${BRAND.name} via WhatsApp, Instagram (${BRAND.instagramHandle}), or send us an inquiry online.`,
  openGraph: {
    title: `Contact & How to Order | ${BRAND.name}`,
    description: `Reach ${BRAND.name} on WhatsApp, Instagram ${BRAND.instagramHandle}, or ${BRAND.email}.`,
  },
};

const ORDER_STEPS = [
  {
    step: "01",
    title: "Browse & Pick a Size",
    description:
      "Explore our collection, zoom into fabric details, and tap your little one's size.",
  },
  {
    step: "02",
    title: "Message Us Directly",
    description:
      "Tap \"Order on WhatsApp\" to send a pre-filled message, or DM us on Instagram.",
  },
  {
    step: "03",
    title: "Personal Confirmation",
    description:
      "Our boutique team confirms availability, answers sizing questions, and arranges dispatch.",
  },
] as const;

async function InquiryFormWithParams({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParamsPromise;
  const productId = typeof sp.product === "string" ? sp.product : undefined;
  const productName = typeof sp.piece === "string" ? sp.piece : undefined;

  return <InquiryForm productId={productId} productName={productName} />;
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 pb-16 md:px-6 md:py-12">
      {/* Header */}
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-orchid">
          Get in Touch
        </p>
        <h1 className="font-display text-4xl font-bold text-plum sm:text-5xl">
          Contact &amp; How to Order
        </h1>
        <p className="text-base leading-relaxed text-muted">
          We love helping parents find the right fit and silhouette. Reach out
          on WhatsApp, Instagram, email, or leave a note below.
        </p>
      </header>

      {/* 3-step How to Order */}
      <section aria-labelledby="how-to-order-heading" className="space-y-4">
        <h2
          id="how-to-order-heading"
          className="font-display text-2xl font-bold text-plum sm:text-3xl"
        >
          How to Order in 3 Simple Steps
        </h2>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {ORDER_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-border-soft bg-white p-5 shadow-xs"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-lilac text-xs font-bold text-plum">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold text-ink">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Direct channels + Inquiry form */}
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <section className="space-y-4 rounded-3xl border border-border-soft bg-lilac/60 p-6 sm:p-7">
          <h2 className="font-display text-2xl font-bold text-plum">
            Direct Channels
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Fastest response for sizing checks, stock availability, and orders:
          </p>

          <div className="space-y-3 pt-1">
            <Button variant="whatsapp" size="lg" className="w-full justify-start" asChild>
              <a
                href={getWhatsAppUrl(
                  "Hi RR Revera, I'd like to inquire about an outfit."
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </Button>

            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-3 rounded-full border border-border-soft bg-white px-5 text-sm font-semibold text-plum transition-colors hover:bg-lilac"
            >
              <InstagramIcon className="h-5 w-5 text-orchid" />
              <span>Instagram {BRAND.instagramHandle}</span>
            </a>

            <a
              href={`mailto:${BRAND.email}`}
              className="flex min-h-12 items-center gap-3 rounded-full border border-border-soft bg-white px-5 text-sm font-semibold text-plum transition-colors hover:bg-lilac"
            >
              <Mail className="h-5 w-5 text-plum" />
              <span>{BRAND.email}</span>
            </a>
          </div>
        </section>

        <section className="rounded-3xl border border-border-soft bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-5 space-y-1">
            <h2 className="font-display text-2xl font-bold text-plum">
              Send an Inquiry
            </h2>
            <p className="text-sm text-muted">
              Prefer a message here? We&apos;ll save your note directly for our
              team.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-72 animate-pulse rounded-2xl bg-lilac/50" />
            }
          >
            <InquiryFormWithParams searchParamsPromise={searchParams} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
