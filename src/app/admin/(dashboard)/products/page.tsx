import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getAdminProducts } from "@/lib/queries/admin";
import { Button } from "@/components/ui/button";
import { AdminProductList } from "@/components/admin/admin-product-list";

export const metadata: Metadata = {
  title: "Products",
};

async function ProductsListLoader() {
  const { products, error } = await getAdminProducts();
  return <AdminProductList initialProducts={products} schemaError={error} />;
}

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-plum">
            Products
          </h1>
          <p className="text-sm text-muted">
            Add pieces, upload photos, and toggle storefront visibility.
          </p>
        </div>

        <Button variant="primary" size="lg" className="w-full sm:w-auto" asChild>
          <Link href="/admin/products/new">
            <Plus className="h-5 w-5" />
            Add Product
          </Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-3xl bg-lilac/70"
              />
            ))}
          </div>
        }
      >
        <ProductsListLoader />
      </Suspense>
    </div>
  );
}
