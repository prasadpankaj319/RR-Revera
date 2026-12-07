"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { destroyCloudinaryImage } from "@/lib/cloudinary";
import { productSchema } from "@/lib/validations";
import type { ActionResult } from "@/actions/admin-categories";

export interface ProductPayload {
  name: string;
  slug: string;
  description: string;
  price_inr: number;
  category_id: string | null;
  sizes: string[];
  featured: boolean;
  published: boolean;
  images: { url: string; public_id: string; position: number }[];
}

function revalidateCatalogPaths(slug?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/collection");
  revalidatePath("/");
  if (slug) {
    revalidatePath(`/collection/${slug}`);
  }
}

export async function createProductAction(
  input: ProductPayload
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const { supabase } = await requireAdminUser();
    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid product fields.",
      };
    }

    const { images, ...productData } = parsed.data;

    const { data: created, error: insertError } = await supabase
      .from("products")
      .insert(productData)
      .select("id, slug")
      .single();

    if (insertError || !created) {
      if (insertError?.code === "23505") {
        return {
          ok: false,
          error: `A product with slug "${productData.slug}" already exists.`,
        };
      }
      return {
        ok: false,
        error: `Could not create product: ${insertError?.message ?? "Unknown database error"}`,
      };
    }

    if (images.length > 0) {
      const imageRows = images.map((img, index) => ({
        product_id: created.id,
        url: img.url,
        public_id: img.public_id,
        position: index,
      }));

      const { error: imgError } = await supabase
        .from("product_images")
        .insert(imageRows);

      if (imgError) {
        return {
          ok: false,
          error: `Product saved, but saving images failed: ${imgError.message}`,
        };
      }
    }

    revalidateCatalogPaths(created.slug);
    return { ok: true, data: created };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create product.",
    };
  }
}

export async function updateProductAction(
  id: string,
  input: ProductPayload
): Promise<ActionResult<{ slug: string }>> {
  try {
    const { supabase } = await requireAdminUser();
    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid product fields.",
      };
    }

    const { images, ...productData } = parsed.data;

    // Fetch existing images so removed Cloudinary assets can be cleaned up
    const { data: prevImages } = await supabase
      .from("product_images")
      .select("public_id")
      .eq("product_id", id);

    const { data: updated, error: updateError } = await supabase
      .from("products")
      .update(productData)
      .eq("id", id)
      .select("slug")
      .single();

    if (updateError || !updated) {
      if (updateError?.code === "23505") {
        return {
          ok: false,
          error: `Slug "${productData.slug}" is already used by another product.`,
        };
      }
      return {
        ok: false,
        error: `Could not update product: ${updateError?.message ?? "Product not found."}`,
      };
    }

    // Replace product_images rows in exact order
    const { error: delImgError } = await supabase
      .from("product_images")
      .delete()
      .eq("product_id", id);

    if (delImgError) {
      return {
        ok: false,
        error: `Could not update product images: ${delImgError.message}`,
      };
    }

    if (images.length > 0) {
      const imageRows = images.map((img, index) => ({
        product_id: id,
        url: img.url,
        public_id: img.public_id,
        position: index,
      }));

      const { error: insImgError } = await supabase
        .from("product_images")
        .insert(imageRows);

      if (insImgError) {
        return {
          ok: false,
          error: `Could not save reordered images: ${insImgError.message}`,
        };
      }
    }

    // Best-effort cleanup for images removed from this product
    const nextPublicIds = new Set(images.map((img) => img.public_id));
    const removed = (prevImages ?? []).filter(
      (img) => !nextPublicIds.has(img.public_id)
    );
    await Promise.allSettled(
      removed.map((img) => destroyCloudinaryImage(img.public_id))
    );

    revalidateCatalogPaths(updated.slug);
    revalidatePath(`/admin/products/${id}`);
    return { ok: true, data: { slug: updated.slug } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update product.",
    };
  }
}

export async function toggleProductFlagAction(
  id: string,
  field: "published" | "featured",
  value: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();

    const { data, error } = await supabase
      .from("products")
      .update({ [field]: value })
      .eq("id", id)
      .select("slug")
      .single();

    if (error) {
      return {
        ok: false,
        error: `Could not update ${field}: ${error.message}`,
      };
    }

    revalidateCatalogPaths(data?.slug);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : `Failed to update ${field}.`,
    };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();

    const { data: images } = await supabase
      .from("product_images")
      .select("public_id")
      .eq("product_id", id);

    const { data: deleted, error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .select("slug")
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        error: `Could not delete product: ${error.message}`,
      };
    }

    if (images && images.length > 0) {
      await Promise.allSettled(
        images.map((img) => destroyCloudinaryImage(img.public_id))
      );
    }

    revalidateCatalogPaths(deleted?.slug);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete product.",
    };
  }
}
