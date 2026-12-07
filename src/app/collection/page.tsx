import { Suspense } from "react";
import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";
import { getCategories, getPublishedProducts } from "@/lib/queries/catalog";
import { CollectionCatalog } from "@/components/storefront/collection-catalog";
import { ProductCardSkeleton } from "@/components/storefront/product-card";

export const metadata: Metadata = {
  title: "Collection",
  description: `Browse ${BRAND.name}'s curated girls' dresses, co-ord sets, and occasionwear. Select your size and order directly on WhatsApp.`,
};

type SortParam = "newest" | "price-asc" | "price-desc";

function parseSort(value: string | string[] | undefined): SortParam {
  if (value === "price-asc" || value === "price-desc") return value;
  return "newest";
}

async function CollectionLoader({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParamsPromise;
  const categorySlug =
    typeof sp.category === "string" ? sp.category : undefined;
  const size = typeof sp.size === "string" ? sp.size : undefined;
  const sort = parseSort(sp.sort);

  const [{ products, total }, categories] = await Promise.all([
    getPublishedProducts({ categorySlug, size, sort, limit: 12, offset: 0 }),
    getCategories(),
  ]);

  return (
    <CollectionCatalog
      initialProducts={products}
      initialTotal={total}
      categories={categories}
      initialCategory={categorySlug ?? ""}
      initialSize={size ?? ""}
      initialSort={sort}
    />
  );
}

function CollectionSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 md:px-6 md:py-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export default function CollectionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="pb-12">
      <div className="mx-auto max-w-6xl px-4 pb-3 pt-6 md:px-6 md:pt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-orchid">
          {BRAND.name} Boutique
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-plum md:text-4xl">
          The Collection
        </h1>
      </div>

      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionLoader searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
