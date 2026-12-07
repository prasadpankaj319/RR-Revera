import { Suspense } from "react";
import type { Metadata } from "next";
import { getAdminCategories } from "@/lib/queries/admin";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata: Metadata = {
  title: "Categories",
};

async function CategoriesContent() {
  const { categories, hasPositionColumn, error } = await getAdminCategories();
  return (
    <CategoryManager
      initialCategories={categories}
      hasPositionColumn={hasPositionColumn}
      schemaError={error}
    />
  );
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-plum">
          Categories
        </h1>
        <p className="text-sm text-muted">
          Add, rename, reorder, and safely manage storefront categories.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-56 animate-pulse rounded-3xl bg-lilac/70" />
        }
      >
        <CategoriesContent />
      </Suspense>
    </div>
  );
}
