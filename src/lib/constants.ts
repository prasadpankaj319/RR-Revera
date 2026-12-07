export const BRAND = {
  name: "RR Revera",
  tagline: "Timeless – For Every Occasion",
  subtitle: "Girls' Boutique Apparel",
  instagramHandle: "@rr_revera",
  instagramUrl: "https://instagram.com/rr_revera",
  email: "rrrevera@gmail.com",
} as const;

export const STANDARD_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
] as const;

export const DEFAULT_CATEGORY_ORDER = [
  "kurtis",
  "t-shirts-tops",
  "co-ord-sets",
  "dresses-frocks",
  "ethnic-festive",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;
