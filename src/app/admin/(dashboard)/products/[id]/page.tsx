import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import {
  getAdminCategories,
  getAdminProductById,
} from "@/lib/queries/admin";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "Edit Product",
};

async function EditProductFormLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const [{ product }, { categories }] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductForm categories={categories} initialProduct={product} />;
}

export default function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
          Edit Piece
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-3xl bg-lilac/70" />
        }
      >
        <EditProductFormLoader paramsPromise={params} />
      </Suspense>
    </div>
  );
}
