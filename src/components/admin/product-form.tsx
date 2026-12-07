"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Check } from "lucide-react";
import { toast } from "sonner";
import { STANDARD_SIZES } from "@/lib/constants";
import { slugify } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { Category, ProductWithRelations } from "@/types/database";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/admin-products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  CloudinaryImageUploader,
  type UploadedProductImage,
} from "@/components/admin/cloudinary-image-uploader";

interface ProductFormProps {
  categories: Category[];
  initialProduct?: ProductWithRelations;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [name, setName] = React.useState(initialProduct?.name ?? "");
  const [slug, setSlug] = React.useState(initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(isEditing);
  const [priceInr, setPriceInr] = React.useState(
    initialProduct ? String(initialProduct.price_inr) : ""
  );
  const [categoryId, setCategoryId] = React.useState(
    initialProduct?.category_id ?? ""
  );
  const [description, setDescription] = React.useState(
    initialProduct?.description ?? ""
  );
  const [sizes, setSizes] = React.useState<string[]>(
    initialProduct?.sizes ?? ["S", "M", "L"]
  );
  const [customSize, setCustomSize] = React.useState("");
  const [featured, setFeatured] = React.useState(
    initialProduct?.featured ?? false
  );
  const [published, setPublished] = React.useState(
    initialProduct?.published ?? true
  );
  const [images, setImages] = React.useState<UploadedProductImage[]>(
    initialProduct?.product_images.map((img, i) => ({
      url: img.url,
      public_id: img.public_id,
      position: i,
    })) ?? []
  );

  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const allSizeChoices = React.useMemo(() => {
    const merged = new Set<string>(STANDARD_SIZES);
    for (const s of sizes) merged.add(s);
    return Array.from(merged);
  }, [sizes]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const addCustomSize = () => {
    const clean = customSize.trim();
    if (!clean) return;
    if (!sizes.includes(clean)) {
      setSizes((prev) => [...prev, clean]);
    }
    setCustomSize("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);

    const payload = {
      name,
      slug: slug || slugify(name),
      description,
      price_inr: Number(priceInr),
      category_id: categoryId || null,
      sizes,
      featured,
      published,
      images: images.map((img, index) => ({
        url: img.url,
        public_id: img.public_id,
        position: index,
      })),
    };

    const res = initialProduct
      ? await updateProductAction(initialProduct.id, payload)
      : await createProductAction(payload);

    setSaving(false);

    if (!res.ok) {
      const msg = res.error ?? "Could not save product.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    toast.success(isEditing ? "Product updated." : "Product created.");
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Basic Details */}
      <section className="space-y-4 rounded-3xl border border-border-soft bg-white p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-2xl font-bold text-plum">
          Piece Details
        </h2>

        <div className="space-y-1.5">
          <Label htmlFor="prod-name">Product Name</Label>
          <Input
            id="prod-name"
            placeholder="e.g. Lavender Blossom Linen Dress"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-slug">URL Slug</Label>
            <Input
              id="prod-slug"
              placeholder="lavender-blossom-linen-dress"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-price">Price (INR ₹)</Label>
            <Input
              id="prod-price"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="1899"
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-category">Category</Label>
          <select
            id="prod-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="flex min-h-11 w-full rounded-2xl border border-border-soft bg-white px-4 py-2.5 text-base text-ink focus:border-plum focus:outline-none"
          >
            <option value="">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-description">Description</Label>
          <Textarea
            id="prod-description"
            rows={4}
            placeholder="Describe fabric, embroidery, fit, and occasion…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
      </section>

      {/* Sizes */}
      <section className="space-y-4 rounded-3xl border border-border-soft bg-white p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-2xl font-bold text-plum">
          Available Sizes
        </h2>

        <div className="flex flex-wrap gap-2">
          {allSizeChoices.map((sz) => {
            const active = sizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleSize(sz)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-plum bg-plum text-white"
                    : "border-border-soft bg-white text-ink hover:bg-lilac"
                )}
              >
                {active && <Check className="h-3.5 w-3.5" />}
                {sz}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Custom size (e.g. XXXL)"
            value={customSize}
            onChange={(e) => setCustomSize(e.target.value)}
          />
          <Button type="button" variant="outline" onClick={addCustomSize}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </section>

      {/* Photos */}
      <section className="space-y-4 rounded-3xl border border-border-soft bg-white p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-2xl font-bold text-plum">Photos</h2>
        <CloudinaryImageUploader images={images} onChange={setImages} />
      </section>

      {/* Visibility toggles */}
      <section className="space-y-4 rounded-3xl border border-border-soft bg-white p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-2xl font-bold text-plum">
          Visibility
        </h2>

        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <p className="text-sm font-semibold text-ink">Published</p>
            <p className="text-xs text-muted">
              Visible to customers on the storefront.
            </p>
          </div>
          <Switch
            checked={published}
            onCheckedChange={setPublished}
            aria-label="Published toggle"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-border-soft pt-4">
          <div>
            <p className="text-sm font-semibold text-ink">Featured on Home</p>
            <p className="text-xs text-muted">
              Highlights this piece in the Home page swipe carousel.
            </p>
          </div>
          <Switch
            checked={featured}
            onCheckedChange={setFeatured}
            aria-label="Featured toggle"
          />
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving
            ? "Saving…"
            : isEditing
              ? "Save Changes"
              : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
