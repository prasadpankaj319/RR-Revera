"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { categorySchema } from "@/lib/validations";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

function revalidateCategoryPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/collection");
  revalidatePath("/");
}

export async function createCategoryAction(input: {
  name: string;
  slug: string;
}): Promise<
  ActionResult<{
    id: string;
    name: string;
    slug: string;
    position?: number;
    created_at: string;
  }>
> {
  try {
    const { supabase } = await requireAdminUser();
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid category details.",
      };
    }

    // Try inserting with next position; fall back cleanly if 0002 migration isn't run yet
    const { data: existingPos, error: posErr } = await supabase
      .from("categories")
      .select("position")
      .order("position", { ascending: false })
      .limit(1);

    if (!posErr) {
      const nextPosition =
        existingPos && existingPos[0]?.position !== undefined
          ? existingPos[0].position + 1
          : 0;

      const { data, error } = await supabase
        .from("categories")
        .insert({ ...parsed.data, position: nextPosition })
        .select("id, name, slug, position, created_at")
        .single();

      if (error) {
        if (error.code === "23505") {
          return {
            ok: false,
            error: `A category with slug "${parsed.data.slug}" already exists.`,
          };
        }
        return {
          ok: false,
          error: `Could not create category: ${error.message}`,
        };
      }

      revalidateCategoryPaths();
      return { ok: true, data };
    }

    const { data, error } = await supabase
      .from("categories")
      .insert(parsed.data)
      .select("id, name, slug, created_at")
      .single();

    if (error) {
      if (error.code === "23505") {
        return {
          ok: false,
          error: `A category with slug "${parsed.data.slug}" already exists.`,
        };
      }
      return {
        ok: false,
        error: `Could not create category: ${error.message}`,
      };
    }

    revalidateCategoryPaths();
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to create category.",
    };
  }
}

export async function updateCategoryAction(
  id: string,
  input: { name: string; slug: string }
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid category details.",
      };
    }

    const { error } = await supabase
      .from("categories")
      .update(parsed.data)
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return {
          ok: false,
          error: `Slug "${parsed.data.slug}" is already used by another category.`,
        };
      }
      return {
        ok: false,
        error: `Could not update category: ${error.message}`,
      };
    }

    revalidateCategoryPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to update category.",
    };
  }
}

const reorderSchema = z.array(z.string().uuid()).min(1);

export async function reorderCategoriesAction(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();
    const parsed = reorderSchema.safeParse(orderedIds);

    if (!parsed.success) {
      return { ok: false, error: "Invalid category order list." };
    }

    for (let index = 0; index < parsed.data.length; index++) {
      const id = parsed.data[index];
      const { error } = await supabase
        .from("categories")
        .update({ position: index })
        .eq("id", id);

      if (error) {
        if (error.message.includes("position")) {
          return {
            ok: false,
            error:
              "Run supabase/migrations/0002_category_position.sql in Supabase SQL Editor first to save category order.",
          };
        }
        return {
          ok: false,
          error: `Could not reorder categories: ${error.message}`,
        };
      }
    }

    revalidateCategoryPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to reorder categories.",
    };
  }
}

export async function deleteCategoryAction(
  id: string,
  reassignToCategoryId?: string | null
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();

    const { count, error: countError } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);

    if (countError) {
      return {
        ok: false,
        error: `Could not check linked products: ${countError.message}`,
      };
    }

    const linkedCount = count ?? 0;

    if (linkedCount > 0) {
      if (!reassignToCategoryId) {
        return {
          ok: false,
          error: `Cannot delete: ${linkedCount} ${linkedCount === 1 ? "product still uses" : "products still use"} this category. Move ${linkedCount === 1 ? "it" : "them"} to another category first.`,
        };
      }

      if (reassignToCategoryId === id) {
        return {
          ok: false,
          error: "Please select a different category to move products into.",
        };
      }

      const { error: moveError } = await supabase
        .from("products")
        .update({ category_id: reassignToCategoryId })
        .eq("category_id", id);

      if (moveError) {
        return {
          ok: false,
          error: `Could not move products before deleting: ${moveError.message}`,
        };
      }
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);

    if (error) {
      return {
        ok: false,
        error: `Could not delete category: ${error.message}`,
      };
    }

    revalidateCategoryPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to delete category.",
    };
  }
}
