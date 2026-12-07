import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(60, "Category name must be 60 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
});

export const productImageInputSchema = z.object({
  url: z.string().url("Image URL must be valid."),
  public_id: z.string().min(1, "Image public_id is required."),
  position: z.number().int().min(0),
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(120, "Product name must be 120 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(140, "Slug must be 140 characters or fewer.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
  description: z
    .string()
    .trim()
    .min(10, "Please enter a description of at least 10 characters.")
    .max(2500, "Description must be 2500 characters or fewer."),
  price_inr: z.coerce
    .number()
    .int("Price must be a whole number in INR.")
    .min(1, "Price must be at least ₹1.")
    .max(500000, "Price cannot exceed ₹5,00,000."),
  category_id: z.string().uuid("Please choose a valid category.").nullable(),
  sizes: z
    .array(z.string().trim().min(1).max(24))
    .max(15, "Maximum 15 sizes allowed."),
  featured: z.boolean(),
  published: z.boolean(),
  images: z
    .array(productImageInputSchema)
    .max(10, "Maximum 10 images per product."),
});

export const inquirySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your name (at least 2 characters).")
      .max(100, "Name must be 100 characters or fewer."),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(150)
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .trim()
      .max(25, "Phone number is too long.")
      .optional()
      .or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(5, "Please share a short message (at least 5 characters).")
      .max(2000, "Message must be 2000 characters or fewer."),
    product_id: z.string().uuid().optional().or(z.literal("")),
    website: z.string().max(0).optional().or(z.literal("")), // honeypot
  })
  .refine(
    (val) => Boolean(val.email?.trim() || val.phone?.trim()),
    {
      message: "Please provide either a phone number or an email so we can reply.",
      path: ["phone"],
    }
  );
