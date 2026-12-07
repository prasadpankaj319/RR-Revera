"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, RotateCcw, MessageCircle, Check } from "lucide-react";
import { toast } from "sonner";
import { STANDARD_SIZES } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Category, ProductWithRelations } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/components/storefront/product-card";

type SortOption = "newest" | "price-asc" | "price-desc";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest first",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
};

const PAGE_SIZE = 12;

interface CollectionCatalogProps {
  initialProducts: ProductWithRelations[];
  initialTotal: number;
  categories: Category[];
  initialCategory?: string;
  initialSize?: string;
  initialSort?: SortOption;
}

export function CollectionCatalog({
  initialProducts,
  initialTotal,
  categories,
  initialCategory = "",
  initialSize = "",
  initialSort = "newest",
}: CollectionCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] =
    React.useState<ProductWithRelations[]>(initialProducts);
  const [total, setTotal] = React.useState(initialTotal);
  const [selectedCategory, setSelectedCategory] =
    React.useState(initialCategory);
  const [selectedSize, setSelectedSize] = React.useState(initialSize);
  const [selectedSort, setSelectedSort] = React.useState<SortOption>(initialSort);

  // Draft values inside the mobile bottom sheet
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [draftCategory, setDraftCategory] = React.useState(initialCategory);
  const [draftSize, setDraftSize] = React.useState(initialSize);
  const [draftSort, setDraftSort] = React.useState<SortOption>(initialSort);

  const [loading, setLoading] = React.useState(false);
  const [loadingMore, setLoadingMore] = React.useState(false);

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (selectedSize ? 1 : 0) +
    (selectedSort !== "newest" ? 1 : 0);

  const availableSizes = React.useMemo(() => {
    const set = new Set<string>(STANDARD_SIZES);
    for (const p of products) {
      for (const s of p.sizes) set.add(s);
    }
    return Array.from(set);
  }, [products]);

  const syncUrl = React.useCallback(
    (category: string, size: string, sort: SortOption) => {
      const params = new URLSearchParams(searchParams.toString());
      if (category) params.set("category", category);
      else params.delete("category");

      if (size) params.set("size", size);
      else params.delete("size");

      if (sort && sort !== "newest") params.set("sort", sort);
      else params.delete("sort");

      const qs = params.toString();
      router.replace(qs ? `/collection?${qs}` : "/collection", {
        scroll: false,
      });
    },
    [router, searchParams]
  );

  const fetchProducts = React.useCallback(
    async (
      category: string,
      size: string,
      sort: SortOption,
      offset = 0,
      append = false
    ) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String(offset),
          sort,
        });
        if (category) params.set("category", category);
        if (size) params.set("size", size);

        const res = await fetch(`/api/products?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to load collection");
        const data = (await res.json()) as {
          products: ProductWithRelations[];
          total: number;
        };

        setProducts((prev) =>
          append ? [...prev, ...data.products] : data.products
        );
        setTotal(data.total);
      } catch {
        toast.error("Could not load pieces. Please try again.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  const applyFilters = React.useCallback(
    async (category: string, size: string, sort: SortOption) => {
      setSelectedCategory(category);
      setSelectedSize(size);
      setSelectedSort(sort);
      setDraftCategory(category);
      setDraftSize(size);
      setDraftSort(sort);
      syncUrl(category, size, sort);
      await fetchProducts(category, size, sort, 0, false);
    },
    [fetchProducts, syncUrl]
  );

  const handleReset = () => {
    void applyFilters("", "", "newest");
    setSheetOpen(false);
  };

  const handleLoadMore = () => {
    void fetchProducts(
      selectedCategory,
      selectedSize,
      selectedSort,
      products.length,
      true
    );
  };

  const hasMore = products.length < total;
  const activeCategoryObj = categories.find(
    (c) => c.slug === selectedCategory
  );
  const isEmptyCategoryOnly = Boolean(activeCategoryObj && !selectedSize);

  return (
    <div>
      {/* Sticky mobile filter & sort bar */}
      <div className="sticky top-14 z-30 border-b border-border-soft bg-ivory/95 backdrop-blur-md md:top-16">
        <div className="mx-auto max-w-6xl px-4 py-2.5 md:px-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">
              {loading
                ? "Updating…"
                : `${total} ${total === 1 ? "piece" : "pieces"}`}
              {selectedSize ? ` · Size ${selectedSize}` : ""}
            </p>

            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-xs font-semibold text-plum hover:bg-lilac"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}

              {/* Bottom sheet filter/sort trigger */}
              <Sheet
                open={sheetOpen}
                onOpenChange={(open) => {
                  if (open) {
                    setDraftCategory(selectedCategory);
                    setDraftSize(selectedSize);
                    setDraftSort(selectedSort);
                  }
                  setSheetOpen(open);
                }}
              >
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2 border-border-soft bg-white"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    Filter &amp; Sort
                    {activeFilterCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-plum px-1.5 text-[11px] font-bold text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>

                <SheetContent side="bottom" className="bg-ivory px-5 pt-6">
                  <div className="mx-auto max-w-lg space-y-6">
                    <div>
                      <SheetTitle>Filter &amp; Sort</SheetTitle>
                      <SheetDescription>
                        Narrow down outfits by style, size, or price.
                      </SheetDescription>
                    </div>

                    {/* Category pills */}
                    {categories.length > 0 && (
                      <div className="space-y-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                          Category
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setDraftCategory("")}
                            className={cn(
                              "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                              draftCategory === ""
                                ? "border-plum bg-plum text-white"
                                : "border-border-soft bg-white text-ink hover:bg-lilac"
                            )}
                          >
                            All
                          </button>
                          {categories.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setDraftCategory(cat.slug)}
                              className={cn(
                                "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                                draftCategory === cat.slug
                                  ? "border-plum bg-plum text-white"
                                  : "border-border-soft bg-white text-ink hover:bg-lilac"
                              )}
                            >
                              {cat.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Size pills */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Size
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setDraftSize("")}
                          className={cn(
                            "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                            draftSize === ""
                              ? "border-plum bg-plum text-white"
                              : "border-border-soft bg-white text-ink hover:bg-lilac"
                          )}
                        >
                          All sizes
                        </button>
                        {availableSizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setDraftSize((prev) => (prev === sz ? "" : sz))
                            }
                            className={cn(
                              "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                              draftSize === sz
                                ? "border-plum bg-plum text-white"
                                : "border-border-soft bg-white text-ink hover:bg-lilac"
                            )}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sort options */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Sort by
                      </p>
                      <div className="grid gap-2">
                        {(Object.keys(SORT_LABELS) as SortOption[]).map(
                          (option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setDraftSort(option)}
                              className={cn(
                                "flex min-h-11 items-center justify-between rounded-2xl border px-4 text-sm font-medium transition-colors",
                                draftSort === option
                                  ? "border-plum bg-lilac text-plum font-semibold"
                                  : "border-border-soft bg-white text-ink hover:bg-lilac/50"
                              )}
                            >
                              <span>{SORT_LABELS[option]}</span>
                              {draftSort === option && (
                                <Check className="h-4 w-4 text-plum" />
                              )}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={handleReset}
                      >
                        Clear all
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        className="flex-1"
                        onClick={() => {
                          setSheetOpen(false);
                          void applyFilters(draftCategory, draftSize, draftSort);
                        }}
                      >
                        Show results
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Quick one-tap horizontal category bar */}
          {categories.length > 0 && (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => void applyFilters("", selectedSize, selectedSort)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm",
                  selectedCategory === ""
                    ? "border-plum bg-plum text-white"
                    : "border-border-soft bg-white text-ink hover:bg-lilac"
                )}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    void applyFilters(cat.slug, selectedSize, selectedSort)
                  }
                  className={cn(
                    "min-h-11 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm",
                    selectedCategory === cat.slug
                      ? "border-plum bg-plum text-white"
                      : "border-border-soft bg-white text-ink hover:bg-lilac"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product grid */}
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 md:px-6 md:py-8">
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-border-soft bg-white p-8 text-center shadow-xs">
            <p className="font-display text-2xl font-bold text-plum">
              {isEmptyCategoryOnly
                ? "New styles coming soon"
                : "No matching pieces found"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {isEmptyCategoryOnly && activeCategoryObj
                ? `We\u2019re curating new ${activeCategoryObj.name} pieces right now. Browse our other styles or message us on WhatsApp for upcoming arrivals.`
                : activeFilterCount > 0
                  ? "Try clearing a category or size filter to see more outfits."
                  : "Our catalog is currently being updated. Message us on WhatsApp for available designs."}
            </p>
            <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
              {activeFilterCount > 0 && (
                <Button type="button" variant="outline" onClick={handleReset}>
                  {isEmptyCategoryOnly ? "View all pieces" : "Reset Filters"}
                </Button>
              )}
              <Button variant="whatsapp" asChild>
                <a
                  href={getWhatsAppUrl(
                    activeCategoryObj
                      ? `Hi RR Revera, could you let me know when new ${activeCategoryObj.name} styles arrive?`
                      : "Hi RR Revera, I'm looking for an outfit — what's currently available?"
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  Ask on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={index < 4}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="min-w-48"
                >
                  {loadingMore ? "Loading more…" : "Load more pieces"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
