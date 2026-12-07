import { DEFAULT_CATEGORY_ORDER } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, ProductWithRelations } from "@/types/database";

function sortCategoriesFallback(rows: Category[]): Category[] {
  const rank = new Map<string, number>(
    DEFAULT_CATEGORY_ORDER.map((slug, idx) => [slug, idx])
  );
  return [...rows].sort((a, b) => {
    const ra = rank.get(a.slug) ?? 999;
    const rb = rank.get(b.slug) ?? 999;
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });
}

const PRODUCT_SELECT = `
  id,
  slug,
  name,
  description,
  price_inr,
  category_id,
  sizes,
  featured,
  published,
  created_at,
  categories (
    id,
    name,
    slug
  ),
  product_images (
    id,
    product_id,
    url,
    public_id,
    position
  )
`;

function normalizeProduct(row: unknown): ProductWithRelations {
  const item = row as ProductWithRelations & {
    categories: ProductWithRelations["categories"] | ProductWithRelations["categories"][];
  };
  const cat = Array.isArray(item.categories)
    ? (item.categories[0] ?? null)
    : item.categories;
  const images = [...(item.product_images ?? [])].sort(
    (a, b) => a.position - b.position
  );

  return {
    ...item,
    categories: cat,
    product_images: images,
  };
}

export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, position, created_at")
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (!error) {
      return (data ?? []) as Category[];
    }

    // Fallback if migration 0002_category_position.sql hasn't been executed yet
    if (error.message.includes("position")) {
      const { data: legacyData, error: legacyError } = await supabase
        .from("categories")
        .select("id, name, slug, created_at")
        .order("created_at", { ascending: true });

      if (legacyError) {
        console.warn("[catalog] getCategories:", legacyError.message);
        return [];
      }
      return sortCategoriesFallback((legacyData ?? []) as Category[]);
    }

    console.warn("[catalog] getCategories:", error.message);
    return [];
  } catch (err) {
    console.warn("[catalog] getCategories exception:", err);
    return [];
  }
}

export async function getFeaturedProducts(
  limit = 8
): Promise<ProductWithRelations[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("published", true)
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.warn("[catalog] getFeaturedProducts:", error.message);
      return [];
    }

    const normalized = (data ?? []).map(normalizeProduct);
    if (normalized.length > 0) {
      return normalized;
    }

    // Fall back to newest published pieces if none are marked featured yet
    const { data: fallback, error: fallbackError } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (fallbackError) {
      return [];
    }
    return (fallback ?? []).map(normalizeProduct);
  } catch (err) {
    console.warn("[catalog] getFeaturedProducts exception:", err);
    return [];
  }
}

export interface PublishedProductsFilter {
  categorySlug?: string;
  size?: string;
  sort?: "newest" | "price-asc" | "price-desc";
  limit?: number;
  offset?: number;
}

export async function getPublishedProducts(
  filter: PublishedProductsFilter = {}
): Promise<{ products: ProductWithRelations[]; total: number }> {
  try {
    const supabase = createPublicClient();
    let categoryId: string | undefined;

    if (filter.categorySlug) {
      const { data: cat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", filter.categorySlug)
        .maybeSingle();

      if (!cat) {
        return { products: [], total: 0 };
      }
      categoryId = cat.id;
    }

    let query = supabase
      .from("products")
      .select(PRODUCT_SELECT, { count: "exact" })
      .eq("published", true);

    if (categoryId) {
      query = query.eq("category_id", categoryId);
    }

    if (filter.size) {
      query = query.contains("sizes", [filter.size]);
    }

    switch (filter.sort) {
      case "price-asc":
        query = query.order("price_inr", { ascending: true });
        break;
      case "price-desc":
        query = query.order("price_inr", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
        break;
    }

    const offset = filter.offset ?? 0;
    const limit = filter.limit ?? 12;
    query = query.range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
      console.warn("[catalog] getPublishedProducts:", error.message);
      return { products: [], total: 0 };
    }

    return {
      products: (data ?? []).map(normalizeProduct),
      total: count ?? 0,
    };
  } catch (err) {
    console.warn("[catalog] getPublishedProducts exception:", err);
    return { products: [], total: 0 };
  }
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithRelations | null> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }
    return normalizeProduct(data);
  } catch (err) {
    console.warn("[catalog] getProductBySlug exception:", err);
    return null;
  }
}

export async function getRelatedProducts(
  product: ProductWithRelations,
  limit = 4
): Promise<ProductWithRelations[]> {
  try {
    const supabase = createPublicClient();
    let query = supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("published", true)
      .neq("id", product.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (product.category_id) {
      query = query.eq("category_id", product.category_id);
    }

    const { data, error } = await query;
    if (error) {
      return [];
    }

    const primary = (data ?? []).map(normalizeProduct);
    if (primary.length >= limit || !product.category_id) {
      return primary;
    }

    // Top up with other published pieces if the category has fewer items
    const excludeIds = [product.id, ...primary.map((p) => p.id)];
    const { data: extra } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("published", true)
      .not("id", "in", `(${excludeIds.join(",")})`)
      .order("created_at", { ascending: false })
      .limit(limit - primary.length);

    return [...primary, ...(extra ?? []).map(normalizeProduct)];
  } catch (err) {
    console.warn("[catalog] getRelatedProducts exception:", err);
    return [];
  }
}
