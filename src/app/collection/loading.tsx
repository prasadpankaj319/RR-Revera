import { ProductCardSkeleton } from "@/components/storefront/product-card";

export default function CollectionLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <div className="mb-6 space-y-2">
        <div className="h-3 w-24 animate-pulse rounded-full bg-lilac" />
        <div className="h-9 w-48 animate-pulse rounded-xl bg-lilac" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
