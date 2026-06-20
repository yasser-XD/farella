export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string; // e.g. 'Size 6', 'Gold', 'Silver'
  price_override?: number | null;
  is_available: boolean;
  sort_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text?: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  short_desc?: string;
  price: number;
  compare_price?: number | null;
  category_id?: string | null;
  material?: string;
  tags?: string[];
  is_published: boolean;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
  
  // Expanded properties (joined in queries or mock data)
  category?: Category | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  variantId?: string;
  variantName?: string;
  price: number;
  quantity: number;
  image: string;
}

export interface EnquiryDetails {
  cart: CartItem[];
  customerName: string;
  customerPhone: string;
  city?: string;
  note?: string;
}

export interface Enquiry {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_city?: string;
  customer_note?: string;
  items: CartItem[];
  estimated_total: number;
  created_at: string;
}
