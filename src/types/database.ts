export interface Category {
  id: string;
  name: string;
  slug: string;
  position?: number;
  created_at: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_inr: number;
  category_id: string | null;
  sizes: string[];
  featured: boolean;
  published: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  public_id: string;
  position: number;
}

export interface ProductWithRelations extends Product {
  categories: Pick<Category, "id" | "name" | "slug"> | null;
  product_images: ProductImage[];
}

export interface Inquiry {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  product_id: string | null;
  created_at: string;
  is_read: boolean;
}
