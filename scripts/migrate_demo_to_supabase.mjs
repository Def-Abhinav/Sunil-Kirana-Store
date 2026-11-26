import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const BUCKET_NAME = "product-images";
const DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const DEFAULT_ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const args = new Set(process.argv.slice(2));
const IS_DRY_RUN = args.has("--dry-run");
const SKIP_IMAGE_CHECK = args.has("--skip-image-check");

/**
 * Loads key=value pairs from .env.local without overwriting existing process.env vars.
 */
function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const result = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    result[key] = val;
  }
  return result;
}

/**
 * Safely parses an exported TypeScript array literal (CATEGORIES_DATA or PRODUCTS_DATA).
 */
function loadDemoArray(tsFilePath, exportName) {
  const source = fs.readFileSync(tsFilePath, "utf8");
  const pattern = new RegExp(
    `export const ${exportName}\\s*:[^=]+=\\s*(\\[[\\s\\S]*?\\]);`
  );
  const match = source.match(pattern);
  if (!match) {
    throw new Error(`Could not locate ${exportName} in ${tsFilePath}`);
  }
  const data = vm.runInNewContext(`(${match[1]})`, Object.create(null), {
    timeout: 1000,
  });
  if (!Array.isArray(data)) {
    throw new Error(`${exportName} did not evaluate to an array.`);
  }
  return data;
}

/**
 * Validates demo categories and products before any network or database calls.
 */
function validateDemoData(categories, products) {
  const errors = [];
  const validCategories = [];
  const validProducts = [];
  const categorySlugs = new Set();
  const productSlugs = new Set();

  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];
    const name = typeof cat?.name === "string" ? cat.name.trim() : "";
    const slug = typeof cat?.slug === "string" ? cat.slug.trim() : "";

    if (!name || !slug) {
      errors.push({
        type: "category",
        index: i,
        id: cat?.id ?? null,
        slug: slug || null,
        reason: "Missing required category name or slug.",
      });
      continue;
    }
    if (categorySlugs.has(slug)) {
      errors.push({
        type: "category",
        index: i,
        id: cat?.id ?? null,
        slug,
        reason: `Duplicate category slug in demo data: ${slug}`,
      });
      continue;
    }
    categorySlugs.add(slug);
    validCategories.push({ ...cat, name, slug, sortOrder: i + 1 });
  }

  for (let i = 0; i < products.length; i++) {
    const prod = products[i];
    const name = typeof prod?.name === "string" ? prod.name.trim() : "";
    const slug = typeof prod?.slug === "string" ? prod.slug.trim() : "";
    const categorySlug =
      typeof prod?.category === "string" ? prod.category.trim() : "";

    if (!name || !slug || !categorySlug) {
      errors.push({
        type: "product",
        index: i,
        id: prod?.id ?? null,
        slug: slug || null,
        reason: "Missing required product name, slug, or category slug.",
      });
      continue;
    }
    if (!categorySlugs.has(categorySlug)) {
      errors.push({
        type: "product",
        index: i,
        id: prod?.id ?? null,
        slug,
        reason: `References unknown category slug: ${categorySlug}`,
      });
      continue;
    }
    if (productSlugs.has(slug)) {
      errors.push({
        type: "product",
        index: i,
        id: prod?.id ?? null,
        slug,
        reason: `Duplicate product slug in demo data: ${slug}`,
      });
      continue;
    }
    productSlugs.add(slug);
    validProducts.push({
      ...prod,
      name,
      slug,
      category: categorySlug,
      sortOrder: i + 1,
    });
  }

  return { validCategories, validProducts, validationErrors: errors };
}

/**
 * Lists all object paths in a storage folder without modifying anything.
 */
async function listStorageFolderPaths(supabase, folder) {
  const existing = new Set();
  let offset = 0;
  const limit = 1000;

  while (true) {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list(folder, { limit, offset, sortBy: { column: "name", order: "asc" } });

    if (error) {
      throw new Error(`Failed to list storage folder '${folder}': ${error.message}`);
    }
    if (!data || data.length === 0) break;

    for (const entry of data) {
      if (entry.name && entry.id !== null) {
        existing.add(`${folder}/${entry.name}`);
      }
    }

    if (data.length < limit) break;
    offset += limit;
  }

  return existing;
}

/**
 * Finds an already-existing object for `<folder>/<slug>.<ext>` so existing files are never overwritten.
 */
function findExistingStoragePath(existingSet, folder, slug) {
  for (const ext of Object.values(MIME_TO_EXT)) {
    const candidate = `${folder}/${slug}.${ext}`;
    if (existingSet.has(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Verifies the product-images bucket configuration and restrictions before any uploads.
 */
async function verifyStorageBucket(supabase, hasServiceRole) {
  if (!hasServiceRole) {
    // Public anon key cannot call storage.getBucket; verify list access on bucket folders.
    const [catPaths, prodPaths] = await Promise.all([
      listStorageFolderPaths(supabase, "categories"),
      listStorageFolderPaths(supabase, "products"),
    ]);
    return {
      verifiedViaAdminApi: false,
      bucketName: BUCKET_NAME,
      public: true,
      fileSizeLimit: DEFAULT_MAX_FILE_SIZE_BYTES,
      allowedMimeTypes: DEFAULT_ALLOWED_MIME_TYPES,
      existingCategoryFiles: catPaths,
      existingProductFiles: prodPaths,
      note: "Running dry-run without SUPABASE_SERVICE_ROLE_KEY; bucket list verified via public read, bucket metadata uses migration limits (5 MB, jpeg/png/webp). Live run requires SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  const { data: bucket, error } = await supabase.storage.getBucket(BUCKET_NAME);
  if (error || !bucket) {
    throw new Error(
      `Storage bucket '${BUCKET_NAME}' verification failed: ${error?.message || "Bucket not found"}`
    );
  }

  if (!bucket.public) {
    throw new Error(
      `Storage bucket '${BUCKET_NAME}' must be public for storefront image reading.`
    );
  }

  const fileSizeLimit = bucket.file_size_limit || DEFAULT_MAX_FILE_SIZE_BYTES;
  const allowedMimeTypes =
    Array.isArray(bucket.allowed_mime_types) && bucket.allowed_mime_types.length > 0
      ? bucket.allowed_mime_types
      : DEFAULT_ALLOWED_MIME_TYPES;

  const [catPaths, prodPaths] = await Promise.all([
    listStorageFolderPaths(supabase, "categories"),
    listStorageFolderPaths(supabase, "products"),
  ]);

  return {
    verifiedViaAdminApi: true,
    bucketName: bucket.id,
    public: bucket.public,
    fileSizeLimit,
    allowedMimeTypes,
    existingCategoryFiles: catPaths,
    existingProductFiles: prodPaths,
    note: "Bucket metadata and restrictions verified via Supabase Storage API.",
  };
}

/**
 * Downloads an image from a local file path or HTTPS URL and validates MIME type and byte size.
 */
async function fetchAndValidateImage(imageSource, bucketInfo, downloadCache) {
  if (!imageSource || typeof imageSource !== "string" || !imageSource.trim()) {
    throw new Error("Empty image source.");
  }

  const source = imageSource.trim();
  if (downloadCache.has(source)) {
    return downloadCache.get(source);
  }

  let buffer;
  let mimeType;

  if (source.startsWith("http://") || source.startsWith("https://")) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(source, {
        signal: controller.signal,
        headers: {
          Accept: "image/jpeg,image/png,image/webp;q=0.9,*/*;q=0.1",
          "User-Agent": "SunilKiranaMigration/1.0",
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }
      const rawContentType = (response.headers.get("content-type") || "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      mimeType = rawContentType === "image/jpg" ? "image/jpeg" : rawContentType;
      const arrayBuf = await response.arrayBuffer();
      buffer = Buffer.from(arrayBuf);
    } finally {
      clearTimeout(timer);
    }
  } else {
    const resolvedLocal = path.isAbsolute(source)
      ? source
      : path.resolve(ROOT_DIR, source.replace(/^\/+/, ""));
    if (!fs.existsSync(resolvedLocal)) {
      throw new Error(`Local image file not found: ${resolvedLocal}`);
    }
    buffer = fs.readFileSync(resolvedLocal);
    const ext = path.extname(resolvedLocal).toLowerCase();
    mimeType =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".jpg" || ext === ".jpeg"
            ? "image/jpeg"
            : "application/octet-stream";
  }

  if (!bucketInfo.allowedMimeTypes.includes(mimeType)) {
    throw new Error(
      `Unsupported image MIME type '${mimeType}'. Allowed: ${bucketInfo.allowedMimeTypes.join(", ")}`
    );
  }

  if (buffer.byteLength === 0) {
    throw new Error("Downloaded image is empty (0 bytes).");
  }

  if (buffer.byteLength > bucketInfo.fileSizeLimit) {
    throw new Error(
      `Image size (${buffer.byteLength} bytes) exceeds bucket limit (${bucketInfo.fileSizeLimit} bytes).`
    );
  }

  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new Error(`No file extension mapping for MIME type '${mimeType}'.`);
  }

  const result = { buffer, mimeType, ext, sizeBytes: buffer.byteLength };
  downloadCache.set(source, result);
  return result;
}

/**
 * Resolves or uploads an image into `<folder>/<slug>.<ext>` without ever overwriting existing objects.
 */
async function ensureStorageImage({
  supabase,
  folder,
  slug,
  imageSource,
  bucketInfo,
  existingSet,
  downloadCache,
  dryRun,
  skipImageCheck,
  report,
}) {
  const alreadyStored = findExistingStoragePath(existingSet, folder, slug);
  if (alreadyStored) {
    report.images.reusedExisting.push({ folder, slug, path: alreadyStored });
    return alreadyStored;
  }

  if (dryRun && skipImageCheck) {
    const plannedPath = `${folder}/${slug}.jpg`;
    report.images.plannedUploads.push({
      folder,
      slug,
      path: plannedPath,
      source: imageSource,
      note: "Image download skipped via --skip-image-check.",
    });
    return plannedPath;
  }

  try {
    const img = await fetchAndValidateImage(imageSource, bucketInfo, downloadCache);
    const targetPath = `${folder}/${slug}.${img.ext}`;

    if (existingSet.has(targetPath)) {
      report.images.reusedExisting.push({ folder, slug, path: targetPath });
      return targetPath;
    }

    if (dryRun) {
      report.images.plannedUploads.push({
        folder,
        slug,
        path: targetPath,
        mimeType: img.mimeType,
        sizeBytes: img.sizeBytes,
        source: imageSource,
      });
      return targetPath;
    }

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(targetPath, img.buffer, {
        contentType: img.mimeType,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    existingSet.add(targetPath);
    report.images.uploaded.push({
      folder,
      slug,
      path: targetPath,
      mimeType: img.mimeType,
      sizeBytes: img.sizeBytes,
    });
    return targetPath;
  } catch (err) {
    report.images.failed.push({
      folder,
      slug,
      source: imageSource,
      error: err.message,
    });
    return null;
  }
}

async function main() {
  const envLocal = loadEnvFile(path.join(ROOT_DIR, ".env.local"));
  const supabaseUrl = (
    process.env.VITE_SUPABASE_URL ||
    envLocal.VITE_SUPABASE_URL ||
    ""
  ).trim();
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    envLocal.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  ).trim();
  const anonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    envLocal.VITE_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  if (!supabaseUrl || !supabaseUrl.startsWith("http")) {
    throw new Error("Missing valid VITE_SUPABASE_URL in environment or .env.local.");
  }

  if (!IS_DRY_RUN && !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY environment variable is required for actual migration execution. Set it in your shell (never in browser code or .env.example)."
    );
  }

  const activeKey = serviceRoleKey || anonKey;
  if (!activeKey) {
    throw new Error(
      "No Supabase key available. Provide SUPABASE_SERVICE_ROLE_KEY (or VITE_SUPABASE_ANON_KEY for --dry-run)."
    );
  }

  const supabase = createClient(supabaseUrl, activeKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rawCategories = loadDemoArray(
    path.join(ROOT_DIR, "src/data/categoriesData.ts"),
    "CATEGORIES_DATA"
  );
  const rawProducts = loadDemoArray(
    path.join(ROOT_DIR, "src/data/productsData.ts"),
    "PRODUCTS_DATA"
  );

  const { validCategories, validProducts, validationErrors } = validateDemoData(
    rawCategories,
    rawProducts
  );

  const bucketInfo = await verifyStorageBucket(supabase, Boolean(serviceRoleKey));

  const { data: existingCategories, error: catFetchError } = await supabase
    .from("categories")
    .select("id, slug, name, image_path");
  if (catFetchError) {
    throw new Error(`Failed to inspect existing categories: ${catFetchError.message}`);
  }

  const { data: existingProducts, error: prodFetchError } = await supabase
    .from("products")
    .select("id, slug, name, image_path");
  if (prodFetchError) {
    throw new Error(`Failed to inspect existing products: ${prodFetchError.message}`);
  }

  const categorySlugToRow = new Map(
    (existingCategories || []).map((row) => [row.slug, row])
  );
  const productSlugToRow = new Map(
    (existingProducts || []).map((row) => [row.slug, row])
  );

  const report = {
    mode: IS_DRY_RUN ? "dry-run" : "live",
    timestamp: new Date().toISOString(),
    supabaseUrl,
    authMode: serviceRoleKey ? "service_role (local-only)" : "anon (dry-run read-only)",
    bucketVerification: {
      bucketName: bucketInfo.bucketName,
      verifiedViaAdminApi: bucketInfo.verifiedViaAdminApi,
      public: bucketInfo.public,
      fileSizeLimitBytes: bucketInfo.fileSizeLimit,
      allowedMimeTypes: bucketInfo.allowedMimeTypes,
      note: bucketInfo.note,
    },
    existingRecordsBeforeRun: {
      categoriesCount: existingCategories?.length || 0,
      productsCount: existingProducts?.length || 0,
    },
    sourceCounts: {
      rawCategories: rawCategories.length,
      validCategories: validCategories.length,
      rawProducts: rawProducts.length,
      validProducts: validProducts.length,
    },
    validationErrors,
    images: {
      uploaded: [],
      plannedUploads: [],
      reusedExisting: [],
      failed: [],
    },
    categories: {
      inserted: [],
      plannedInserts: [],
      skippedExisting: [],
      errors: [],
    },
    products: {
      inserted: [],
      plannedInserts: [],
      skippedExisting: [],
      errors: [],
    },
  };

  const manifest = {
    generatedAt: report.timestamp,
    mode: report.mode,
    categories: [],
    products: [],
  };

  const downloadCache = new Map();

  // Phase A: Categories
  for (const cat of validCategories) {
    const existing = categorySlugToRow.get(cat.slug);
    if (existing) {
      report.categories.skippedExisting.push({
        demoId: cat.id,
        slug: cat.slug,
        existingUuid: existing.id,
      });
      manifest.categories.push({
        demoId: cat.id,
        slug: cat.slug,
        supabaseId: existing.id,
        imagePath: existing.image_path,
        status: "existing_preserved",
      });
      continue;
    }

    const imagePath = await ensureStorageImage({
      supabase,
      folder: "categories",
      slug: cat.slug,
      imageSource: cat.image,
      bucketInfo,
      existingSet: bucketInfo.existingCategoryFiles,
      downloadCache,
      dryRun: IS_DRY_RUN,
      skipImageCheck: SKIP_IMAGE_CHECK,
      report,
    });

    const payload = {
      name: cat.name,
      slug: cat.slug,
      description: cat.description?.trim() || null,
      icon_name: cat.iconName?.trim() || "Wheat",
      image_path: imagePath,
      sort_order: cat.sortOrder,
      is_active: typeof cat.isActive === "boolean" ? cat.isActive : true,
    };

    if (IS_DRY_RUN) {
      const plannedUuid = `dry-run-cat-${cat.slug}`;
      categorySlugToRow.set(cat.slug, { id: plannedUuid, slug: cat.slug, ...payload });
      report.categories.plannedInserts.push({
        demoId: cat.id,
        slug: cat.slug,
        imagePath,
        isActive: payload.is_active,
        sortOrder: payload.sort_order,
      });
      manifest.categories.push({
        demoId: cat.id,
        slug: cat.slug,
        supabaseId: null,
        imagePath,
        status: "planned_insert",
      });
      continue;
    }

    const { data: inserted, error: insertError } = await supabase
      .from("categories")
      .insert([payload])
      .select("id, slug, image_path")
      .single();

    if (insertError || !inserted) {
      report.categories.errors.push({
        demoId: cat.id,
        slug: cat.slug,
        error: insertError?.message || "Unknown category insert error",
      });
      continue;
    }

    categorySlugToRow.set(inserted.slug, inserted);
    report.categories.inserted.push({
      demoId: cat.id,
      slug: inserted.slug,
      supabaseId: inserted.id,
      imagePath: inserted.image_path,
    });
    manifest.categories.push({
      demoId: cat.id,
      slug: inserted.slug,
      supabaseId: inserted.id,
      imagePath: inserted.image_path,
      status: "inserted",
    });
  }

  // Phase B: Products
  for (const prod of validProducts) {
    const existing = productSlugToRow.get(prod.slug);
    if (existing) {
      report.products.skippedExisting.push({
        demoId: prod.id,
        slug: prod.slug,
        existingUuid: existing.id,
      });
      manifest.products.push({
        demoId: prod.id,
        slug: prod.slug,
        supabaseId: existing.id,
        imagePath: existing.image_path,
        status: "existing_preserved",
      });
      continue;
    }

    const resolvedCategory = categorySlugToRow.get(prod.category);
    if (!resolvedCategory) {
      report.products.errors.push({
        demoId: prod.id,
        slug: prod.slug,
        error: `Target category '${prod.category}' does not exist in Supabase.`,
      });
      continue;
    }

    const imagePath = await ensureStorageImage({
      supabase,
      folder: "products",
      slug: prod.slug,
      imageSource: prod.image,
      bucketInfo,
      existingSet: bucketInfo.existingProductFiles,
      downloadCache,
      dryRun: IS_DRY_RUN,
      skipImageCheck: SKIP_IMAGE_CHECK,
      report,
    });

    const payload = {
      name: prod.name,
      slug: prod.slug,
      description: prod.shortDescription?.trim() || null,
      category_id: resolvedCategory.id,
      brand: prod.brand?.trim() || null,
      pack_size: prod.packSize?.trim() || null,
      variants: Array.isArray(prod.variants) ? prod.variants : [],
      subcategory: prod.subcategory?.trim() || null,
      search_keywords: Array.isArray(prod.searchKeywords) ? prod.searchKeywords : [],
      image_path: imagePath,
      is_featured: Boolean(prod.featured),
      is_active: Boolean(prod.available), // Strictly preserve original available flag
      sort_order: prod.sortOrder,
    };

    if (IS_DRY_RUN) {
      report.products.plannedInserts.push({
        demoId: prod.id,
        slug: prod.slug,
        categorySlug: prod.category,
        imagePath,
        isFeatured: payload.is_featured,
        isActive: payload.is_active,
        sortOrder: payload.sort_order,
      });
      manifest.products.push({
        demoId: prod.id,
        slug: prod.slug,
        supabaseId: null,
        categorySlug: prod.category,
        imagePath,
        status: "planned_insert",
      });
      continue;
    }

    const { data: inserted, error: insertError } = await supabase
      .from("products")
      .insert([payload])
      .select("id, slug, category_id, image_path")
      .single();

    if (insertError || !inserted) {
      report.products.errors.push({
        demoId: prod.id,
        slug: prod.slug,
        error: insertError?.message || "Unknown product insert error",
      });
      continue;
    }

    productSlugToRow.set(inserted.slug, inserted);
    report.products.inserted.push({
      demoId: prod.id,
      slug: inserted.slug,
      supabaseId: inserted.id,
      categoryId: inserted.category_id,
      imagePath: inserted.image_path,
    });
    manifest.products.push({
      demoId: prod.id,
      slug: inserted.slug,
      supabaseId: inserted.id,
      categoryId: inserted.category_id,
      imagePath: inserted.image_path,
      status: "inserted",
    });
  }

  const reportFile = IS_DRY_RUN
    ? path.join(ROOT_DIR, "scripts/migration-dry-run-report.json")
    : path.join(ROOT_DIR, "scripts/migration-report.json");
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), "utf8");

  if (!IS_DRY_RUN) {
    const manifestFile = path.join(ROOT_DIR, "scripts/migration-manifest.json");
    fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2), "utf8");
  }

  console.log(`\n=== Sunil Kirana Store Demo Migration (${report.mode.toUpperCase()}) ===`);
  console.log(`Auth mode               : ${report.authMode}`);
  console.log(`Bucket                  : ${report.bucketVerification.bucketName} (${report.bucketVerification.note})`);
  console.log(`Existing DB rows        : ${report.existingRecordsBeforeRun.categoriesCount} categories, ${report.existingRecordsBeforeRun.productsCount} products`);
  console.log(`Validated source items  : ${report.sourceCounts.validCategories}/${report.sourceCounts.rawCategories} categories, ${report.sourceCounts.validProducts}/${report.sourceCounts.rawProducts} products`);
  console.log(`Validation errors       : ${report.validationErrors.length}`);
  if (IS_DRY_RUN) {
    console.log(`Planned image uploads   : ${report.images.plannedUploads.length}`);
    console.log(`Reused existing images  : ${report.images.reusedExisting.length}`);
    console.log(`Image check failures    : ${report.images.failed.length}`);
    console.log(`Planned cat inserts     : ${report.categories.plannedInserts.length} (skipped existing: ${report.categories.skippedExisting.length})`);
    console.log(`Planned prod inserts    : ${report.products.plannedInserts.length} (skipped existing: ${report.products.skippedExisting.length})`);
  } else {
    console.log(`Images uploaded         : ${report.images.uploaded.length}`);
    console.log(`Reused existing images  : ${report.images.reusedExisting.length}`);
    console.log(`Image upload failures   : ${report.images.failed.length}`);
    console.log(`Categories inserted     : ${report.categories.inserted.length} (skipped existing: ${report.categories.skippedExisting.length}, errors: ${report.categories.errors.length})`);
    console.log(`Products inserted       : ${report.products.inserted.length} (skipped existing: ${report.products.skippedExisting.length}, errors: ${report.products.errors.length})`);
    console.log(`Manifest written        : scripts/migration-manifest.json`);
  }
  console.log(`Report written          : ${path.relative(ROOT_DIR, reportFile)}`);
  if (report.images.failed.length > 0) {
    console.log(`\nImage failures (will insert with image_path = null):`);
    for (const f of report.images.failed) {
      console.log(`  - [${f.folder}/${f.slug}] ${f.error}`);
    }
  }
}

main().catch((err) => {
  console.error("Migration script failed:", err.message);
  process.exit(1);
});
