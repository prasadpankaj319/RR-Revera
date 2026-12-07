import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getAdminCategories } from "@/lib/queries/admin";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "Add Product",
};

async function NewProductFormLoader() {
  const { categories } = await getAdminCategories();
  return <ProductForm categories={categories} />;
}

export default function NewAdminProductPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-plum"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>
        <h1 className="mt-1 font-display text-3xl font-bold text-plum">
          Add New Piece
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-3xl bg-lilac/70" />
        }
      >
        <NewProductFormLoader />
      </Suspense>
    </div>
  );
}
