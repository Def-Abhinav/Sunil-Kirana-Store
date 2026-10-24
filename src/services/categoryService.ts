import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { Category, DbCategory, CategoryFormData } from "../types";
import {
  uploadProductImage,
  deleteStorageImage,
  resolveImageUrl,
} from "./storageService";

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

function mapDbCategoryToCategory(row: any, itemCount: number = 0): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    iconName: row.icon_name || "Wheat",
    image: resolveImageUrl(row.image_path),
    imagePath: row.image_path || undefined,
    description: row.description || "",
    sortOrder: row.sort_order || 0,
    isActive: !!row.is_active,
    itemCount: itemCount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetches all active categories for public storefront navigation and aisle cards.
 */
export async function getPublicCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase connection is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  }

  // Fetch active categories
  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (catError) {
    console.error("Error fetching public categories:", catError);
    throw new Error(`Failed to load categories: ${catError.message}`);
  }

  // Count active products per category
  const { data: productCounts, error: countError } = await supabase
    .from("products")
    .select("category_id")
    .eq("is_active", true);

  const countMap: Record<string, number> = {};
  if (!countError && productCounts) {
    productCounts.forEach((p) => {
      countMap[p.category_id] = (countMap[p.category_id] || 0) + 1;
    });
  }

  return (categories || []).map((cat) =>
    mapDbCategoryToCategory(cat, countMap[cat.id] || 0)
  );
}

/**
 * Fetches all categories (active and inactive) for admin management.
 */
export async function getAllCategoriesAdmin(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (catError) {
    console.error("Error fetching admin categories:", catError);
    throw new Error(`Failed to fetch categories: ${catError.message}`);
  }

  // Count all products (published + hidden) per category
  const { data: productCounts } = await supabase
    .from("products")
    .select("category_id");

  const countMap: Record<string, number> = {};
  if (productCounts) {
    productCounts.forEach((p) => {
      countMap[p.category_id] = (countMap[p.category_id] || 0) + 1;
    });
  }

  return (categories || []).map((cat) =>
    mapDbCategoryToCategory(cat, countMap[cat.id] || 0)
  );
}

/**
 * Fetches a single category by ID.
 */
export async function getCategoryById(id: string): Promise<Category | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching category:", error);
    throw new Error(`Failed to get category: ${error.message}`);
  }

  return data ? mapDbCategoryToCategory(data) : null;
}

/**
 * Creates a new category.
 */
export async function createCategory(formData: CategoryFormData): Promise<Category> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  if (!formData.name.trim()) {
    throw new Error("Category name is required.");
  }

  let finalImagePath: string | null = formData.currentImagePath || null;

  if (formData.imageFile) {
    const uploadResult = await uploadProductImage(formData.imageFile, "categories");
    finalImagePath = uploadResult.path;
  }

  let candidateSlug = formData.slug?.trim() ? slugify(formData.slug) : slugify(formData.name);
  if (!candidateSlug) candidateSlug = `cat-${Date.now()}`;

  // Check slug collision
  const { data: collision } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", candidateSlug)
    .maybeSingle();

  if (collision) {
    candidateSlug = `${candidateSlug}-${Math.random().toString(36).substring(2, 6)}`;
  }

  const { data, error } = await supabase
    .from("categories")
    .insert([
      {
        name: formData.name.trim(),
        slug: candidateSlug,
        description: formData.description?.trim() || null,
        icon_name: formData.iconName?.trim() || "Wheat",
        image_path: finalImagePath,
        sort_order: formData.sortOrder || 0,
        is_active: formData.isActive !== false,
      },
    ])
    .select("*")
    .single();

  if (error) {
    console.error("Error creating category:", error);
    if (formData.imageFile && finalImagePath) {
      await deleteStorageImage(finalImagePath);
    }
    throw new Error(`Failed to create category: ${error.message}`);
  }

  return mapDbCategoryToCategory(data, 0);
}

/**
 * Updates a category.
 */
export async function updateCategory(
  id: string,
  formData: CategoryFormData
): Promise<Category> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  if (!formData.name.trim()) {
    throw new Error("Category name is required.");
  }

  const current = await getCategoryById(id);
  if (!current) {
    throw new Error("Category not found.");
  }

  let finalImagePath: string | null = formData.currentImagePath || current.imagePath || null;
  let oldImageToClean: string | null = null;

  if (formData.imageFile) {
    const uploadResult = await uploadProductImage(formData.imageFile, "categories");
    oldImageToClean = current.imagePath || null;
    finalImagePath = uploadResult.path;
  }

  let candidateSlug = current.slug;
  if (formData.slug && formData.slug.trim() !== current.slug) {
    candidateSlug = slugify(formData.slug);
    const { data: collision } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", candidateSlug)
      .neq("id", id)
      .maybeSingle();

    if (collision) {
      candidateSlug = `${candidateSlug}-${Math.random().toString(36).substring(2, 6)}`;
    }
  }

  const { data, error } = await supabase
    .from("categories")
    .update({
      name: formData.name.trim(),
      slug: candidateSlug,
      description: formData.description?.trim() || null,
      icon_name: formData.iconName?.trim() || "Wheat",
      image_path: finalImagePath,
      sort_order: formData.sortOrder || 0,
      is_active: formData.isActive,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("Error updating category:", error);
    if (formData.imageFile && finalImagePath) {
      await deleteStorageImage(finalImagePath);
    }
    throw new Error(`Failed to update category: ${error.message}`);
  }

  if (oldImageToClean && oldImageToClean !== finalImagePath) {
    await deleteStorageImage(oldImageToClean);
  }

  return mapDbCategoryToCategory(data);
}

/**
 * Deletes a category.
 * CRITICAL SAFETY CHECK: Blocks deletion if products reference this category.
 */
export async function deleteCategory(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  // Safety check: ensure no products belong to this category
  const { data: assignedProducts, error: checkError } = await supabase
    .from("products")
    .select("id, name")
    .eq("category_id", id);

  if (checkError) {
    throw new Error(`Unable to verify category references: ${checkError.message}`);
  }

  if (assignedProducts && assignedProducts.length > 0) {
    throw new Error(
      `Cannot delete category: ${assignedProducts.length} product(s) (such as "${assignedProducts[0].name}") are currently assigned to this category. Please reassign or delete these products first.`
    );
  }

  const category = await getCategoryById(id);

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    console.error("Error deleting category:", error);
    throw new Error(`Failed to delete category: ${error.message}`);
  }

  if (category?.imagePath) {
    await deleteStorageImage(category.imagePath);
  }

  return true;
}

/**
 * Quick toggle for active/inactive category status.
 */
export async function toggleCategoryStatus(id: string, isActive: boolean): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase
    .from("categories")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    console.error("Error toggling category status:", error);
    throw new Error(`Failed to update category status: ${error.message}`);
  }

  return true;
}
