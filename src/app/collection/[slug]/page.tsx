import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/constants";
import { formatInr } from "@/lib/format";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries/catalog";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/components/storefront/product-card";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Piece Not Found",
    };
  }

  const primaryImage = product.product_images[0]?.url;
  const description = `${product.name} (${formatInr(product.price_inr)}) — ${product.description.slice(0, 140)}`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description,
      type: "website",
      images: primaryImage ? [{ url: primaryImage, alt: product.name }] : [],
    },
  };
}

async function ProductContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, 4);

  return (
    <div>
      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl border-t border-border-soft px-4 pb-28 pt-8 md:px-6 md:pb-16 md:pt-12">
          <h2 className="mb-5 font-display text-2xl font-bold text-plum md:text-3xl">
            You May Also Like
          </h2>
          <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                className="w-[60vw] max-w-[230px] shrink-0 snap-start md:w-auto md:max-w-none"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-lilac/80" />
        <div className="space-y-4">
          <div className="h-6 w-24 animate-pulse rounded-full bg-lilac" />
          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-lilac" />
          <div className="h-8 w-28 animate-pulse rounded-xl bg-lilac" />
          <div className="grid grid-cols-4 gap-2 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} className="h-11 rounded-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductContent paramsPromise={params} />
    </Suspense>
  );
}
