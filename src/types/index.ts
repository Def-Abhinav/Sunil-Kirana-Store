/**
 * Sunil Kirana Store - Data Model Definitions
 * Strictly adhering to requirement: No prices anywhere in the data model or UI.
 */

export interface ProductVariant {
  id: string;
  label: string; // e.g., '500g', '1 kg', '5 kg'
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand?: string;
  categoryId?: string; // Foreign key to Category.id
  category: string; // Matches Category slug for routing and UI filters
  categoryName?: string;
  subcategory?: string;
  packSize: string; // Default pack size, e.g. "1 kg"
  variants?: string[]; // Available pack sizes/variants e.g. ["500g", "1 kg", "5 kg"]
  image: string; // Resolved public URL or fallback
  imagePath?: string; // Supabase storage path
  shortDescription: string;
  featured: boolean;
  available: boolean; // Published status (is_active in DB)
  sortOrder?: number;
  searchKeywords: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  image: string;
  imagePath?: string;
  description: string;
  sortOrder?: number;
  isActive?: boolean;
  itemCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  brand?: string;
  packSize: string;
  quantity: number;
  image: string;
  category: string;
}

/** @deprecated Use CartItem instead */
export type EnquiryListItem = CartItem;

// Database Entities as stored in PostgreSQL / Supabase
export interface DbCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_name: string | null;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbProduct {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: string;
  brand: string | null;
  pack_size: string | null;
  variants: string[] | null;
  subcategory: string | null;
  search_keywords: string[] | null;
  image_path: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: DbCategory; // joined category
}

export interface DbAdminUser {
  user_id: string;
  email: string;
  role: string;
  created_at: string;
}

// Admin Form Payloads (Strictly zero price fields)
export interface ProductFormData {
  name: string;
  slug?: string;
  categoryId: string;
  brand?: string;
  packSize?: string;
  variants?: string[];
  subcategory?: string;
  description: string;
  imageFile?: File | null;
  currentImagePath?: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  searchKeywords?: string[];
}

export interface CategoryFormData {
  name: string;
  slug?: string;
  description?: string;
  iconName?: string;
  imageFile?: File | null;
  currentImagePath?: string;
  sortOrder: number;
  isActive: boolean;
}
