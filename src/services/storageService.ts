import { supabase, isSupabaseConfigured } from "../lib/supabase";

export const BUCKET_NAME = "product-images";
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Clean, lightweight SVG fallback for grocery products
export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 24 24' fill='none' stroke='%232E8752' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' style='background:%23FFF8E9;'><rect width='20' height='20' x='2' y='2' rx='4' fill='%23F0F7F2' stroke='%23BCDEC8'/><path d='M6 2v20'/><path d='M18 2v20'/><path d='M2 6h20'/><path d='M2 18h20'/><circle cx='12' cy='12' r='3' fill='%235BA97D'/></svg>";

/**
 * Validates file MIME type and file size before upload.
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type: ${file.type || "unknown"}. Only JPG, PNG, and WebP are supported.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `File size (${sizeMb} MB) exceeds the maximum allowed limit of 5 MB.`,
    };
  }

  return { valid: true };
}

/**
 * Helper to generate a safe, sanitized filename with unique prefix.
 */
function generateSafeFilePath(file: File, folder: string): string {
  const extension = file.name.split(".").pop()?.toLowerCase() || "webp";
  const baseName = file.name
    .substring(0, file.name.lastIndexOf("."))
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);

  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `${folder}/${timestamp}-${baseName || "item"}-${randomSuffix}.${extension}`;
}

/**
 * Uploads an image to Supabase Storage in the product-images bucket.
 */
export async function uploadProductImage(
  file: File,
  folder: "products" | "categories" = "products"
): Promise<{ path: string; publicUrl: string }> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured. Please configure your .env.local file.");
  }

  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const filePath = generateSafeFilePath(file, folder);

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    console.error("Storage upload error:", uploadError);
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return {
    path: filePath,
    publicUrl: publicUrlData.publicUrl,
  };
}

/**
 * Deletes an image from Supabase Storage if it belongs to our bucket.
 * Ignores external URLs (e.g. Unsplash demonstration links).
 */
export async function deleteStorageImage(imagePathOrUrl?: string | null): Promise<boolean> {
  if (!imagePathOrUrl || !isSupabaseConfigured()) return false;

  // If it's a full external URL not hosted on our supabase storage bucket, don't attempt deletion
  if (
    imagePathOrUrl.startsWith("http://") ||
    imagePathOrUrl.startsWith("https://")
  ) {
    if (!imagePathOrUrl.includes(BUCKET_NAME)) {
      return false;
    }
  }

  // Extract storage path if a full URL was provided
  let cleanPath = imagePathOrUrl;
  if (imagePathOrUrl.includes(`/${BUCKET_NAME}/`)) {
    cleanPath = imagePathOrUrl.split(`/${BUCKET_NAME}/`)[1];
  }

  try {
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([cleanPath]);
    if (error) {
      console.warn("Storage deletion warning:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Storage cleanup exception:", err);
    return false;
  }
}

/**
 * Resolves a stored image path into a publicly viewable URL.
 */
export function resolveImageUrl(imagePathOrUrl?: string | null): string {
  if (!imagePathOrUrl || imagePathOrUrl.trim() === "") {
    return FALLBACK_PRODUCT_IMAGE;
  }

  // If already an absolute URL or data URI, return as-is
  if (
    imagePathOrUrl.startsWith("http://") ||
    imagePathOrUrl.startsWith("https://") ||
    imagePathOrUrl.startsWith("data:")
  ) {
    return imagePathOrUrl;
  }

  // If Supabase is configured, construct public URL
  if (isSupabaseConfigured()) {
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(imagePathOrUrl);
    return data.publicUrl || FALLBACK_PRODUCT_IMAGE;
  }

  return FALLBACK_PRODUCT_IMAGE;
}
