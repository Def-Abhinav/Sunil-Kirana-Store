import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { Product, DbProduct, ProductFormData } from "../types";
import {
  uploadProductImage,
  deleteStorageImage,
  resolveImageUrl,
} from "./storageService";

/**
 * Generates a URL-friendly slug from product name.
 */
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars
    .replace(/\-\-+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start of text
    .replace(/-+$/, ""); // Trim - from end of text
}

/**
 * Transforms a database product row into the frontend Product model.
 */
function mapDbProductToProduct(row: any): Product {
  const categorySlug = row.category?.slug || "general";
  const categoryName = row.category?.name || "General";

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    brand: row.brand || undefined,
    categoryId: row.category_id,
    category: categorySlug,
    categoryName: categoryName,
    subcategory: row.subcategory || undefined,
    packSize: row.pack_size || "1 item",
    variants: row.variants && row.variants.length > 0 ? row.variants : undefined,
    image: resolveImageUrl(row.image_path),
    imagePath: row.image_path || undefined,
    shortDescription: row.description || "",
    featured: !!row.is_featured,
    available: !!row.is_active,
    sortOrder: row.sort_order || 0,
    searchKeywords: row.search_keywords || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetches only published (is_active = true) products for the public catalogue.
 */
export async function getPublicProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase connection is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment."
    );
  }

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      description,
      category_id,
      brand,
      pack_size,
      variants,
      subcategory,
      search_keywords,
      image_path,
      is_featured,
      is_active,
      sort_order,
      created_at,
      updated_at,
      category:categories (
        id,
        name,
        slug
      )
    `)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching public products:", error);
    throw new Error(`Failed to load product catalogue: ${error.message}`);
  }

  return (data || []).map(mapDbProductToProduct);
}

/**
 * Fetches all products (both published and draft/hidden) for the admin dashboard.
 */
export async function getAllProductsAdmin(): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured. Please check your environment variables.");
  }

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      description,
      category_id,
      brand,
      pack_size,
      variants,
      subcategory,
      search_keywords,
      image_path,
      is_featured,
      is_active,
      sort_order,
      created_at,
      updated_at,
      category:categories (
        id,
        name,
        slug
      )
    `)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching admin products:", error);
    throw new Error(`Failed to fetch products for management: ${error.message}`);
  }

  return (data || []).map(mapDbProductToProduct);
}

/**
 * Retrieves a single product by ID.
 */
export async function getProductById(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      description,
      category_id,
      brand,
      pack_size,
      variants,
      subcategory,
      search_keywords,
      image_path,
      is_featured,
      is_active,
      sort_order,
      created_at,
      updated_at,
      category:categories (
        id,
        name,
        slug
      )
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching product by ID:", error);
    throw new Error(`Failed to load product: ${error.message}`);
  }

  return data ? mapDbProductToProduct(data) : null;
}

/**
 * Creates a new product in the database.
 * Uploads local image if provided.
 */
export async function createProduct(formData: ProductFormData): Promise<Product> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  if (!formData.name.trim()) {
    throw new Error("Product name is required.");
  }

  if (!formData.categoryId) {
    throw new Error("Please select a valid category.");
  }

  let finalImagePath: string | null = formData.currentImagePath || null;

  // Upload image if a new file is provided
  if (formData.imageFile) {
    const uploadResult = await uploadProductImage(formData.imageFile, "products");
    finalImagePath = uploadResult.path;
  }

  // Base slug
  let candidateSlug = formData.slug?.trim() ? slugify(formData.slug) : slugify(formData.name);
  if (!candidateSlug) candidateSlug = `prod-${Date.now()}`;

  // Check for slug collision
  const { data: existingSlug } = await supabase
    .from("products")
    .select("id")
    .eq("slug", candidateSlug)
    .maybeSingle();

  if (existingSlug) {
    candidateSlug = `${candidateSlug}-${Math.random().toString(36).substring(2, 6)}`;
  }

  // Generate automated search keywords
  const keywords = new Set<string>();
  keywords.add(formData.name.toLowerCase());
  if (formData.brand) keywords.add(formData.brand.toLowerCase());
  if (formData.subcategory) keywords.add(formData.subcategory.toLowerCase());
  if (formData.searchKeywords) {
    formData.searchKeywords.forEach((k) => keywords.add(k.toLowerCase()));
  }

  const { data, error } = await supabase
    .from("products")
    .insert([
      {
        name: formData.name.trim(),
        slug: candidateSlug,
        description: formData.description?.trim() || null,
        category_id: formData.categoryId,
        brand: formData.brand?.trim() || null,
        pack_size: formData.packSize?.trim() || "1 unit",
        variants: formData.variants && formData.variants.length > 0 ? formData.variants : [],
        subcategory: formData.subcategory?.trim() || null,
        search_keywords: Array.from(keywords),
        image_path: finalImagePath,
        is_featured: !!formData.isFeatured,
        is_active: !!formData.isActive,
        sort_order: formData.sortOrder || 0,
      },
    ])
    .select(`
      id,
      name,
      slug,
      description,
      category_id,
      brand,
      pack_size,
      variants,
      subcategory,
      search_keywords,
      image_path,
      is_featured,
      is_active,
      sort_order,
      created_at,
      updated_at,
      category:categories (
        id,
        name,
        slug
      )
    `)
    .single();

  if (error) {
    console.error("Error creating product:", error);
    // Cleanup newly uploaded image if insert failed
    if (formData.imageFile && finalImagePath) {
      await deleteStorageImage(finalImagePath);
    }
    throw new Error(`Failed to save product: ${error.message}`);
  }

  return mapDbProductToProduct(data);
}

/**
 * Updates an existing product.
 * Replaces image and cleans up obsolete storage files safely.
 */
export async function updateProduct(
  id: string,
  formData: ProductFormData
): Promise<Product> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  if (!formData.name.trim()) {
    throw new Error("Product name is required.");
  }

  // Fetch current product to handle old image cleanup
  const current = await getProductById(id);
  if (!current) {
    throw new Error("Product not found.");
  }

  let finalImagePath: string | null = formData.currentImagePath || current.imagePath || null;
  let oldImageToClean: string | null = null;

  // If a new image was chosen, upload it
  if (formData.imageFile) {
    const uploadResult = await uploadProductImage(formData.imageFile, "products");
    oldImageToClean = current.imagePath || null;
    finalImagePath = uploadResult.path;
  }

  // Keep slug or update if explicitly modified
  let candidateSlug = current.slug;
  if (formData.slug && formData.slug.trim() !== current.slug) {
    candidateSlug = slugify(formData.slug);
    // Check collision
    const { data: collision } = await supabase
      .from("products")
      .select("id")
      .eq("slug", candidateSlug)
      .neq("id", id)
      .maybeSingle();

    if (collision) {
      candidateSlug = `${candidateSlug}-${Math.random().toString(36).substring(2, 6)}`;
    }
  }

  // Keywords
  const keywords = new Set<string>();
  keywords.add(formData.name.toLowerCase());
  if (formData.brand) keywords.add(formData.brand.toLowerCase());
  if (formData.subcategory) keywords.add(formData.subcategory.toLowerCase());
  if (formData.searchKeywords) {
    formData.searchKeywords.forEach((k) => keywords.add(k.toLowerCase()));
  }

  const { data, error } = await supabase
    .from("products")
    .update({
      name: formData.name.trim(),
      slug: candidateSlug,
      description: formData.description?.trim() || null,
      category_id: formData.categoryId,
      brand: formData.brand?.trim() || null,
      pack_size: formData.packSize?.trim() || "1 unit",
      variants: formData.variants && formData.variants.length > 0 ? formData.variants : [],
      subcategory: formData.subcategory?.trim() || null,
      search_keywords: Array.from(keywords),
      image_path: finalImagePath,
      is_featured: !!formData.isFeatured,
      is_active: !!formData.isActive,
      sort_order: formData.sortOrder || 0,
    })
    .eq("id", id)
    .select(`
      id,
      name,
      slug,
      description,
      category_id,
      brand,
      pack_size,
      variants,
      subcategory,
      search_keywords,
      image_path,
      is_featured,
      is_active,
      sort_order,
      created_at,
      updated_at,
      category:categories (
        id,
        name,
        slug
      )
    `)
    .single();

  if (error) {
    console.error("Error updating product:", error);
    // Cleanup newly uploaded file if database update failed
    if (formData.imageFile && finalImagePath) {
      await deleteStorageImage(finalImagePath);
    }
    throw new Error(`Failed to update product: ${error.message}`);
  }

  // If update succeeded and an old image was replaced, safely delete old image
  if (oldImageToClean && oldImageToClean !== finalImagePath) {
    // Check if any other product still references old image
    const { data: otherUsage } = await supabase
      .from("products")
      .select("id")
      .eq("image_path", oldImageToClean)
      .neq("id", id)
      .limit(1);

    if (!otherUsage || otherUsage.length === 0) {
      await deleteStorageImage(oldImageToClean);
    }
  }

  return mapDbProductToProduct(data);
}

/**
 * Deletes a product by ID, along with associated image cleanup.
 */
export async function deleteProduct(id: string, imagePath?: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    console.error("Error deleting product:", error);
    throw new Error(`Failed to delete product: ${error.message}`);
  }

  // Clean up image if no other products are using it
  if (imagePath) {
    const { data: shared } = await supabase
      .from("products")
      .select("id")
      .eq("image_path", imagePath)
      .limit(1);

    if (!shared || shared.length === 0) {
      await deleteStorageImage(imagePath);
    }
  }

  return true;
}

/**
 * Quick toggle for published (is_active) status.
 */
export async function toggleProductStatus(id: string, isActive: boolean): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    console.error("Error toggling product status:", error);
    throw new Error(`Failed to toggle product status: ${error.message}`);
  }

  return true;
}

/**
 * Quick toggle for featured status.
 */
export async function toggleProductFeatured(id: string, isFeatured: boolean): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase
    .from("products")
    .update({ is_featured: isFeatured })
    .eq("id", id);

  if (error) {
    console.error("Error toggling featured status:", error);
    throw new Error(`Failed to update featured flag: ${error.message}`);
  }

  return true;
}
