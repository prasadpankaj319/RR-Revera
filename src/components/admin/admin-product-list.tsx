"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Trash2, ExternalLink, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { formatInr } from "@/lib/format";
import type { ProductWithRelations } from "@/types/database";
import {
  deleteProductAction,
  toggleProductFlagAction,
} from "@/actions/admin-products";
import { Switch } from "@/components/ui/switch";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";

export function AdminProductList({
  initialProducts,
  schemaError,
}: {
  initialProducts: ProductWithRelations[];
  schemaError: string | null;
}) {
  const [products, setProducts] =
    React.useState<ProductWithRelations[]>(initialProducts);
  const [deleteTarget, setDeleteTarget] =
    React.useState<ProductWithRelations | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const handleToggle = async (
    product: ProductWithRelations,
    field: "published" | "featured",
    nextVal: boolean
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, [field]: nextVal } : p))
    );

    const res = await toggleProductFlagAction(product.id, field, nextVal);
    if (!res.ok) {
      // Revert on failure
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, [field]: !nextVal } : p
        )
      );
      toast.error(res.error ?? `Failed updating ${field}.`);
      return;
    }

    toast.success(
      field === "published"
        ? nextVal
          ? `"${product.name}" published.`
          : `"${product.name}" moved to drafts.`
        : nextVal
          ? `"${product.name}" featured on Home.`
          : `"${product.name}" removed from Featured.`
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteProductAction(deleteTarget.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error ?? "Could not delete product.");
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    toast.success(`Deleted "${deleteTarget.name}".`);
    setDeleteTarget(null);
  };

  if (schemaError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
      >
        Could not load products: {schemaError}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-border-soft bg-white p-8 text-center shadow-xs">
        <p className="font-display text-2xl font-bold text-plum">
          No products yet
        </p>
        <p className="mt-2 text-sm text-muted">
          Add your first dress or co-ord set using the button above.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        {products.map((product) => {
          const thumb = product.product_images[0]?.url;

          return (
            <div
              key={product.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-border-soft bg-white p-4 shadow-xs"
            >
              <div className="flex gap-3.5">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream">
                  {thumb ? (
                    <Image
                      src={thumb}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-orchid/50">
                      <Sparkles className="h-5 w-5" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  {product.categories && (
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {product.categories.name}
                    </p>
                  )}
                  <h2 className="line-clamp-2 font-display text-xl font-bold leading-snug text-ink">
                    {product.name}
                  </h2>
                  <p className="text-sm font-bold tabular-nums text-plum">
                    {formatInr(product.price_inr)}
                  </p>
                </div>
              </div>

              {/* Toggles & actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-soft pt-3">
                <div className="flex items-center gap-4">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                    <Switch
                      checked={product.published}
                      onCheckedChange={(v) =>
                        void handleToggle(product, "published", v)
                      }
                      aria-label={`Publish ${product.name}`}
                    />
                    Published
                  </label>
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                    <Switch
                      checked={product.featured}
                      onCheckedChange={(v) =>
                        void handleToggle(product, "featured", v)
                      }
                      aria-label={`Feature ${product.name}`}
                    />
                    Featured
                  </label>
                </div>

                <div className="flex items-center gap-1">
                  {product.published && (
                    <Link
                      href={`/collection/${product.slug}`}
                      aria-label={`View ${product.name} live`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-lilac hover:text-plum"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  )}
                  <Link
                    href={`/admin/products/${product.id}`}
                    aria-label={`Edit ${product.name}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-plum hover:bg-lilac"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    aria-label={`Delete ${product.name}`}
                    onClick={() => setDeleteTarget(product)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete product?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name}" and its uploaded images? This cannot be undone.`
            : ""
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
