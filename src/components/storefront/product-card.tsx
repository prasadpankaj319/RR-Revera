import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductWithRelations } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductCardProps {
  product: ProductWithRelations;
  priority?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps) {
  const primaryImage = product.product_images[0];
  const categoryName = product.categories?.name;

  return (
    <Link
      href={`/collection/${product.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border-soft bg-white shadow-xs transition-all hover:border-plum/30 hover:shadow-md active:scale-[0.99]",
        className
      )}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-muted">
            <Sparkles className="h-6 w-6 text-orchid/60" />
            <span className="text-xs font-medium">Photo coming soon</span>
          </div>
        )}

        {product.featured && (
          <Badge
            variant="plum"
            className="absolute left-2.5 top-2.5 shadow-xs"
          >
            Featured
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1.5 p-3 sm:p-3.5">
        <div className="space-y-1">
          {categoryName && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              {categoryName}
            </p>
          )}
          <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-ink group-hover:text-plum sm:text-xl">
            {product.name}
          </h3>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-1">
          <span className="text-sm font-bold tabular-nums text-plum sm:text-base">
            {formatInr(product.price_inr)}
          </span>
          {product.sizes.length > 0 && (
            <span className="truncate text-[11px] text-muted">
              {product.sizes.length === 1
                ? product.sizes[0]
                : `${product.sizes[0]} – ${product.sizes[product.sizes.length - 1]}`}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-border-soft bg-white",
        className
      )}
    >
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="space-y-2 p-3 sm:p-3.5">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-4/5" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
  );
}
