import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Read categoriesData.ts
const catContent = fs.readFileSync(path.join(rootDir, 'src/data/categoriesData.ts'), 'utf8');
// Read productsData.ts
const prodContent = fs.readFileSync(path.join(rootDir, 'src/data/productsData.ts'), 'utf8');

// Simple parser for Category objects
function parseCategories(tsText) {
  const match = tsText.match(/export const CATEGORIES_DATA: Category\[\] = (\[[\s\S]*?\]);/);
  if (!match) throw new Error("Could not find CATEGORIES_DATA");
  // Evaluate the array safely
  const cleaned = match[1]
    .replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, '') // strip comments
    .replace(/\biconName\s*:/g, '"iconName":')
    .replace(/\bname\s*:/g, '"name":')
    .replace(/\bid\s*:/g, '"id":')
    .replace(/\bslug\s*:/g, '"slug":')
    .replace(/\bimage\s*:/g, '"image":')
    .replace(/\bdescription\s*:/g, '"description":')
    .replace(/\bitemCount\s*:/g, '"itemCount":')
    .replace(/,\s*([\]}])/g, '$1');
  return JSON.parse(cleaned);
}

function parseProducts(tsText) {
  const match = tsText.match(/export const PRODUCTS_DATA: Product\[\] = (\[[\s\S]*?\]);/);
  if (!match) throw new Error("Could not find PRODUCTS_DATA");
  const cleaned = match[1]
    .replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, '') // strip comments
    .replace(/\bid\s*:/g, '"id":')
    .replace(/\bname\s*:/g, '"name":')
    .replace(/\bslug\s*:/g, '"slug":')
    .replace(/\bbrand\s*:/g, '"brand":')
    .replace(/\bsubcategory\s*:/g, '"subcategory":')
    .replace(/\bcategory\s*:/g, '"category":')
    .replace(/\bpackSize\s*:/g, '"packSize":')
    .replace(/\bvariants\s*:/g, '"variants":')
    .replace(/\bimage\s*:/g, '"image":')
    .replace(/\bshortDescription\s*:/g, '"shortDescription":')
    .replace(/\bfeatured\s*:/g, '"featured":')
    .replace(/\bavailable\s*:/g, '"available":')
    .replace(/\bsearchKeywords\s*:/g, '"searchKeywords":')
    .replace(/,\s*([\]}])/g, '$1');
  return JSON.parse(cleaned);
}

const categories = parseCategories(catContent);
const products = parseProducts(prodContent);

console.log(`Parsed ${categories.length} categories and ${products.length} products.`);

function escapeSql(str) {
  if (str === null || str === undefined) return 'NULL';
  return `'${String(str).replace(/'/g, "''")}'`;
}

function escapeArray(arr) {
  if (!arr || !Array.isArray(arr) || arr.length === 0) return "'{}'::text[]";
  const elements = arr.map(e => `"${String(e).replace(/"/g, '\\"')}"`).join(',');
  return `'${elements.replace(/'/g, "''")}'::text[]`;
}

let seedSql = `-- ============================================================================
-- Sunil Kirana Store - Initial Seed Data
-- 15 Department Categories & Authentic Kirana Inventory
-- Zero Price Guarantee: No prices, MRP, or monetary columns.
-- ============================================================================

-- 1. Insert Categories
`;

categories.forEach((cat, index) => {
  seedSql += `
INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    ${escapeSql(cat.name)},
    ${escapeSql(cat.slug)},
    ${escapeSql(cat.description)},
    ${escapeSql(cat.iconName || 'Wheat')},
    ${escapeSql(cat.image)},
    ${index + 1},
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;
`;
});

seedSql += `\n-- 2. Insert Products\n`;

products.forEach((prod, index) => {
  seedSql += `
INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    ${escapeSql(prod.name)},
    ${escapeSql(prod.slug)},
    ${escapeSql(prod.shortDescription)},
    (SELECT id FROM public.categories WHERE slug = ${escapeSql(prod.category)} LIMIT 1),
    ${escapeSql(prod.brand)},
    ${escapeSql(prod.packSize)},
    ${escapeArray(prod.variants)},
    ${escapeSql(prod.subcategory)},
    ${escapeArray(prod.searchKeywords)},
    ${escapeSql(prod.image)},
    ${prod.featured ? 'true' : 'false'},
    true, -- Published by default for seed inventory
    ${index + 1}
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;
`;
});

fs.writeFileSync(path.join(rootDir, 'supabase/seed.sql'), seedSql, 'utf8');
console.log('Successfully wrote supabase/seed.sql');

// Also create supabase/setup_guide.sql combining migration + seed + admin helper
const migrationContent = fs.readFileSync(path.join(rootDir, 'supabase/migrations/20261024000000_init_kirana_schema.sql'), 'utf8');

const setupGuide = `-- ============================================================================
-- Sunil Kirana Store - Turnkey Supabase Setup Script
-- Run this ENTIRE script in your Supabase Project -> SQL Editor
-- It sets up:
--   1. Categories, Products, and Admin Users tables
--   2. Storage Bucket ('product-images') with 5MB upload limit
--   3. Row Level Security (RLS) policies for least-privilege security
--   4. Seed data (15 department aisles + sample kirana inventory)
--   5. Admin grant instructions
-- ============================================================================

${migrationContent}

-- ============================================================================
-- SEED INVENTORY DATA
-- ============================================================================
${seedSql}

-- ============================================================================
-- HOW TO CREATE YOUR FIRST STORE ADMINISTRATOR:
-- ============================================================================
-- Step A: In your Supabase Dashboard, go to "Authentication" -> "Users" -> "Add User" -> "Create User"
--         Enter your admin email (e.g. admin@sunilkirana.com) and a strong password.
--         Copy the generated User UUID (e.g. '00000000-0000-0000-0000-000000000000').
--
-- Step B: Run the following SQL query below replacing the UUID and email with your account:
--
-- INSERT INTO public.admin_users (user_id, email, role)
-- VALUES (
--     'REPLACE_WITH_YOUR_COPIED_AUTH_USER_UUID',
--     'admin@sunilkirana.com',
--     'admin'
-- )
-- ON CONFLICT (user_id) DO NOTHING;
--
-- Step C: Go to your website at /admin/login and sign in with those credentials!
-- ============================================================================
`;

fs.writeFileSync(path.join(rootDir, 'supabase/setup_guide.sql'), setupGuide, 'utf8');
console.log('Successfully wrote supabase/setup_guide.sql');
