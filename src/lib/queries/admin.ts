import { DEFAULT_CATEGORY_ORDER } from "@/lib/constants";
import { requireAdminUser } from "@/lib/auth/require-admin";
import type {
  Category,
  Inquiry,
  ProductWithRelations,
} from "@/types/database";

export interface AdminCategory extends Category {
  productCount: number;
}

export interface AdminStats {
  publishedCount: number;
  draftCount: number;
  categoryCount: number;
  unreadInquiriesCount: number;
  schemaError: string | null;
}

export async function getAdminStats(): Promise<AdminStats> {
  const { supabase } = await requireAdminUser();

  try {
    const [publishedRes, draftRes, catRes, inquiryRes] = await Promise.all([
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("published", true),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("published", false),
      supabase
        .from("categories")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("inquiries")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false),
    ]);

    const firstError =
      publishedRes.error ||
      draftRes.error ||
      catRes.error ||
      inquiryRes.error;

    if (firstError) {
      return {
        publishedCount: 0,
        draftCount: 0,
        categoryCount: 0,
        unreadInquiriesCount: 0,
        schemaError: firstError.message,
      };
    }

    return {
      publishedCount: publishedRes.count ?? 0,
      draftCount: draftRes.count ?? 0,
      categoryCount: catRes.count ?? 0,
      unreadInquiriesCount: inquiryRes.count ?? 0,
      schemaError: null,
    };
  } catch (err) {
    return {
      publishedCount: 0,
      draftCount: 0,
      categoryCount: 0,
      unreadInquiriesCount: 0,
      schemaError:
        err instanceof Error ? err.message : "Failed to load admin metrics.",
    };
  }
}

export async function getAdminCategories(): Promise<{
  categories: AdminCategory[];
  hasPositionColumn: boolean;
  error: string | null;
}> {
  const { supabase } = await requireAdminUser();

  let hasPositionColumn = true;
  let rawCategories: Category[] = [];

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, position, created_at")
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    if (error.message.includes("position")) {
      hasPositionColumn = false;
      const { data: legacyData, error: legacyError } = await supabase
        .from("categories")
        .select("id, name, slug, created_at")
        .order("created_at", { ascending: true });

      if (legacyError) {
        return {
          categories: [],
          hasPositionColumn: false,
          error: legacyError.message,
        };
      }

      const rank = new Map<string, number>(
        DEFAULT_CATEGORY_ORDER.map((slug, idx) => [slug, idx])
      );
      rawCategories = ((legacyData ?? []) as Category[]).sort((a, b) => {
        const ra = rank.get(a.slug) ?? 999;
        const rb = rank.get(b.slug) ?? 999;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name);
      });
    } else {
      return { categories: [], hasPositionColumn: true, error: error.message };
    }
  } else {
    rawCategories = (data ?? []) as Category[];
  }

  const { data: prodRows } = await supabase
    .from("products")
    .select("category_id");

  const countMap = new Map<string, number>();
  for (const row of prodRows ?? []) {
    if (row.category_id) {
      countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
    }
  }

  return {
    categories: rawCategories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.id) ?? 0,
    })),
    hasPositionColumn,
    error: null,
  };
}

export async function getAdminProducts(): Promise<{
  products: ProductWithRelations[];
  error: string | null;
}> {
  const { supabase } = await requireAdminUser();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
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
      categories (id, name, slug),
      product_images (id, product_id, url, public_id, position)
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return { products: [], error: error.message };
  }

  const normalized = (data ?? []).map((row) => {
    const item = row as unknown as ProductWithRelations & {
      categories: ProductWithRelations["categories"] | ProductWithRelations["categories"][];
    };
    return {
      ...item,
      categories: Array.isArray(item.categories)
        ? (item.categories[0] ?? null)
        : item.categories,
      product_images: [...(item.product_images ?? [])].sort(
        (a, b) => a.position - b.position
      ),
    };
  });

  return { products: normalized, error: null };
}

export async function getAdminProductById(id: string): Promise<{
  product: ProductWithRelations | null;
  error: string | null;
}> {
  const { supabase } = await requireAdminUser();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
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
      categories (id, name, slug),
      product_images (id, product_id, url, public_id, position)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { product: null, error: error.message };
  }
  if (!data) {
    return { product: null, error: null };
  }

  const item = data as unknown as ProductWithRelations & {
    categories: ProductWithRelations["categories"] | ProductWithRelations["categories"][];
  };

  return {
    product: {
      ...item,
      categories: Array.isArray(item.categories)
        ? (item.categories[0] ?? null)
        : item.categories,
      product_images: [...(item.product_images ?? [])].sort(
        (a, b) => a.position - b.position
      ),
    },
    error: null,
  };
}

export async function getAdminInquiries(): Promise<{
  inquiries: (Inquiry & { products?: { id: string; name: string; slug: string } | null })[];
  error: string | null;
}> {
  const { supabase } = await requireAdminUser();
  const { data, error } = await supabase
    .from("inquiries")
    .select(
      `
      id,
      name,
      email,
      phone,
      message,
      product_id,
      created_at,
      is_read,
      products (id, name, slug)
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return { inquiries: [], error: error.message };
  }

  return {
    inquiries: (data ?? []) as unknown as (Inquiry & {
      products?: { id: string; name: string; slug: string } | null;
    })[],
    error: null,
  };
}
