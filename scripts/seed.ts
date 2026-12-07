import path from "node:path";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey =
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const cloudApiKey = process.env.CLOUDINARY_API_KEY;
const cloudApiSecret = process.env.CLOUDINARY_API_SECRET;

if (!supabaseUrl || !supabaseSecretKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local"
  );
  process.exit(1);
}

if (!cloudName || !cloudApiKey || !cloudApiSecret) {
  console.error("Missing Cloudinary credentials in .env.local");
  process.exit(1);
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: cloudApiKey,
  api_secret: cloudApiSecret,
  secure: true,
});

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const SAMPLE_CATEGORIES = [
  { name: "Kurtis", slug: "kurtis", position: 0 },
  { name: "T-Shirts & Tops", slug: "t-shirts-tops", position: 1 },
  { name: "Co-ord Sets", slug: "co-ord-sets", position: 2 },
  { name: "Dresses & Frocks", slug: "dresses-frocks", position: 3 },
  { name: "Ethnic & Festive", slug: "ethnic-festive", position: 4 },
];

// Placeholder product names & placeholder prices (INR) for the 4 sample reference garments.
const SAMPLE_PRODUCTS = [
  {
    slug: "lavender-floral-linen-dress",
    name: "Lavender Blossom Linen Dress",
    description:
      "[Sample] Breathable lavender linen dress featuring delicate white floral neckline embroidery, flutter sleeves, and a stitched waist bow. Ideal for daytime celebrations and sunny outings.",
    price_inr: 1899,
    categorySlug: "dresses-frocks",
    sizes: ["XS", "S", "M", "L"],
    featured: true,
    published: true,
    imageFile: "product-1.jpg",
    cloudinaryPublicId: "rr-revera/seed/product-1",
  },
  {
    slug: "pastel-pleated-blouse-skirt-set",
    name: "Pastel Prism Blouse & Pleated Skirt",
    description:
      "[Sample] Crisp ivory puff-sleeve eyelet blouse paired with a soft pastel rainbow pleated skirt. Lightweight comfort with effortless twirl for birthdays and weekend brunches.",
    price_inr: 2199,
    categorySlug: "co-ord-sets",
    sizes: ["XS", "S", "M", "L", "XL"],
    featured: true,
    published: true,
    imageFile: "product-2.jpg",
    cloudinaryPublicId: "rr-revera/seed/product-2",
  },
  {
    slug: "royal-plum-beaded-tulle-gown",
    name: "Royal Amethyst Tulle Gown",
    description:
      "[Sample] Floor-length deep plum occasion gown crafted with intricate beaded lace applique, flutter cap sleeves, satin waist bow, and airy layered tulle.",
    price_inr: 4499,
    categorySlug: "ethnic-festive",
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    published: true,
    imageFile: "product-3.jpg",
    cloudinaryPublicId: "rr-revera/seed/product-3",
  },
  {
    slug: "oatmeal-waffle-lounge-coord-set",
    name: "Oatmeal Waffle Comfort Set",
    description:
      "[Sample] Cozy textured waffle-knit pullover and matching drawstring joggers in warm oatmeal. Soft against delicate skin for travel, playdates, and everyday lounging.",
    price_inr: 1499,
    categorySlug: "co-ord-sets",
    sizes: ["XS", "S", "M", "L"],
    featured: true,
    published: true,
    imageFile: "product-4.jpg",
    cloudinaryPublicId: "rr-revera/seed/product-4",
  },
];

async function upsertCategories() {
  const { data, error } = await supabase
    .from("categories")
    .upsert(SAMPLE_CATEGORIES, { onConflict: "slug" })
    .select("id, slug");

  if (!error && data) {
    return data;
  }

  if (error?.message.includes("position")) {
    const fallbackRows = SAMPLE_CATEGORIES.map(({ name, slug }) => ({
      name,
      slug,
    }));
    const { data: legacyData, error: legacyError } = await supabase
      .from("categories")
      .upsert(fallbackRows, { onConflict: "slug" })
      .select("id, slug");

    if (legacyError || !legacyData) {
      throw new Error(`Failed to upsert categories: ${legacyError?.message}`);
    }
    return legacyData;
  }

  throw new Error(`Failed to upsert categories: ${error?.message}`);
}

async function runSeed() {
  console.log("Seeding RR Revera categories...");
  const categories = await upsertCategories();
  const categoryIdBySlug = new Map(categories.map((c) => [c.slug, c.id]));

  for (const item of SAMPLE_PRODUCTS) {
    const categoryId = categoryIdBySlug.get(item.categorySlug) ?? null;

    const { data: existingProduct } = await supabase
      .from("products")
      .select("id")
      .eq("slug", item.slug)
      .maybeSingle();

    let productId = existingProduct?.id;

    if (!productId) {
      const { data: inserted, error: prodError } = await supabase
        .from("products")
        .insert({
          slug: item.slug,
          name: item.name,
          description: item.description,
          price_inr: item.price_inr,
          category_id: categoryId,
          sizes: item.sizes,
          featured: item.featured,
          published: item.published,
        })
        .select("id")
        .single();

      if (prodError || !inserted) {
        throw new Error(
          `Failed to insert product ${item.slug}: ${prodError?.message}`
        );
      }
      productId = inserted.id;
      console.log(`Inserted product: ${item.name}`);
    } else {
      console.log(`Product already exists (preserved): ${item.slug}`);
    }

    // Check if product already has images; never delete existing images
    const { data: existingImages, error: imgCheckError } = await supabase
      .from("product_images")
      .select("id")
      .eq("product_id", productId)
      .limit(1);

    if (imgCheckError) {
      throw new Error(
        `Failed checking images for ${item.slug}: ${imgCheckError.message}`
      );
    }

    if (!existingImages || existingImages.length === 0) {
      const filePath = path.resolve(process.cwd(), "reference", item.imageFile);
      const uploadResult = await cloudinary.uploader.upload(filePath, {
        public_id: item.cloudinaryPublicId,
        overwrite: false,
        resource_type: "image",
      });

      const { error: imgInsertError } = await supabase
        .from("product_images")
        .insert({
          product_id: productId,
          url: uploadResult.secure_url,
          public_id: uploadResult.public_id,
          position: 0,
        });

      if (imgInsertError) {
        throw new Error(
          `Failed inserting image for ${item.slug}: ${imgInsertError.message}`
        );
      }
      console.log(`Uploaded & linked Cloudinary image for: ${item.slug}`);
    }
  }

  console.log("Seed completed idempotently.");
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
