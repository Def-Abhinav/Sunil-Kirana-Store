# Sunil Kirana Store — Secure Admin Dashboard & Dynamic Product Catalogue

Official web application for **Sunil Kirana Store**, the trusted neighborhood grocery and daily essentials store located near Sabji Mandi, Salempur, Uttar Pradesh (PIN: 274509).

Original visual identity and Harvest Fresh design created by **[Rynostar Technologies](https://rynostar.xo.je)**.

---

## 🌟 Key Features

1. **Harvest Fresh Visual Identity**:
   - Forest green, warm ivory (`#FFF8E9`), crisp white surfaces, and subtle mango-yellow accents.
   - Individual boxed navigation buttons, responsive 15-aisle category cards, and product cards.
2. **Strict Zero-Price kirana Experience**:
   - Zero prices, MRP, or monetary calculations are displayed on the public storefront. Customers assemble an enquiry list ("Parchi") and send their order directly to the store on WhatsApp.
3. **Dynamic Database-Driven Catalogue**:
   - PostgreSQL database schema hosted on Supabase.
   - Real-time product search, department filtering, brand filtering, and sorting.
   - Live category aisle synchronization with product counts.
4. **Secure Administrator Dashboard**:
   - Email and password authentication via Supabase Auth.
   - Enforced database-level authorization via an `admin_users` allowlist table.
   - Protected routes (`/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/:id/edit`, `/admin/categories`).
   - Summary overview metrics calculated dynamically from database tables (Total, Published, Drafts, Categories).
   - Recently modified items log with thumbnails and quick action links.
5. **Robust Product & Category Management**:
   - Full CRUD operations for products and categories.
   - Local image upload to Supabase Storage with client-side validation (JPG/PNG/WebP, max 5 MB).
   - Automated safe file naming, instant image previews, and automated cleanup of obsolete storage files.
   - Foreign-key integrity: prevents deleting categories that have active products assigned to them.
6. **WhatsApp-First Ordering**:
   - Direct 1-tap WhatsApp enquiries with pre-filled product name and pack size.
   - Multi-item "Grocery List" (Parchi mode) that generates a formatted itemized grocery order for WhatsApp.

---

## 🛠️ Technology Stack

- **Frontend Framework**: React 19 (TypeScript)
- **Bundler & Build Tool**: Vite 8 (Rolldown)
- **Routing**: React Router DOM (v7)
- **Styling**: Tailwind CSS (Harvest Fresh theme extension)
- **Icons**: Lucide React
- **Backend / Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Email + Password)
- **Object Storage**: Supabase Storage (`product-images` bucket)

---

## 📁 Project Architecture

```
sunil-kirana-store/
├── .env.example                      # Environment variables template
├── index.html                        # Main HTML entrypoint with Plus Jakarta Sans typography
├── package.json                      # Project dependencies & scripts
├── tailwind.config.js                # Harvest Fresh color tokens & shadow system
├── vite.config.ts                    # Vite build configuration & chunk splitting
├── supabase/
│   ├── setup_guide.sql               # Turnkey 1-click script for Supabase SQL Editor
│   ├── seed.sql                      # 15 Department categories & authentic seed items
│   └── migrations/
│       └── 20261024000000_init_kirana_schema.sql  # Schema, RLS, triggers & storage bucket
└── src/
    ├── App.tsx                       # Central router & protected route definitions
    ├── main.tsx                      # DOM entrypoint
    ├── index.css                     # Global styles, scrollbar & glassmorphism classes
    ├── types/
    │   └── index.ts                  # TypeScript interfaces for products, categories & forms
    ├── config/
    │   └── storeConfig.ts            # Sunil Kirana Store details & WhatsApp generator
    ├── context/
    │   └── AuthContext.tsx           # Authentication provider & admin_users verification
    ├── lib/
    │   └── supabase.ts               # Supabase client initializer with configuration checks
    ├── services/
    │   ├── productService.ts         # Product database queries, mutations & status toggles
    │   ├── categoryService.ts        # Category queries, CRUD & reference constraint checks
    │   └── storageService.ts         # Image validation, upload, safe deletion & URL resolution
    ├── components/
    │   ├── admin/
    │   │   ├── AdminLayout.tsx       # Harvest Fresh admin layout (sidebar + mobile header)
    │   │   ├── ConfirmModal.tsx      # Reusable confirmation dialog for destructive actions
    │   │   ├── ImageUploadZone.tsx   # Drag-and-drop image upload with live preview
    │   │   └── ProtectedRoute.tsx    # Route guard verifying session & admin_users role
    │   ├── common/
    │   │   ├── Navbar.tsx            # Boxed navigation header
    │   │   ├── Footer.tsx            # Store details, hours & admin portal entry
    │   │   └── FloatingWhatsApp.tsx  # Floating quick chat button
    │   ├── home/
    │   │   ├── HeroSection.tsx       # Harvest Fresh hero with direct WhatsApp CTAs
    │   │   ├── CategorySection.tsx   # Dynamic 15 department aisle cards
    │   │   ├── HowToOrder.tsx        # 3-step WhatsApp ordering guide
    │   │   ├── WhyChooseUs.tsx       # Store value propositions
    │   │   ├── AboutSection.tsx      # Salempur location story
    │   │   └── ContactSection.tsx    # Address, business hours & Google Maps link
    │   └── products/
    │       ├── ProductCard.tsx       # Individual product card (no prices)
    │       ├── ProductCatalogue.tsx  # Dynamic search, category filter & grid
    │       ├── ProductQuickViewModal.tsx # Quick details modal
    │       └── EnquiryListDrawer.tsx # Grocery list drawer (Parchi mode)
    └── pages/
        ├── public/
        │   └── HomePage.tsx          # Public catalogue page with dynamic data
        └── admin/
            ├── AdminLoginPage.tsx        # Administrator sign-in page (/admin/login)
            ├── AdminDashboardPage.tsx    # Dashboard overview & summary cards (/admin)
            ├── AdminProductsPage.tsx     # Product table, search & inline toggles (/admin/products)
            ├── AdminProductFormPage.tsx  # Add & edit product form (/admin/products/new & :id/edit)
            └── AdminCategoriesPage.tsx   # Category aisle manager (/admin/categories)
```

---

## 🚀 Setup & Installation Guide

### Step 1: Clone and Install Dependencies

```bash
# Navigate to the project directory
cd "sunil kirana store"

# Install project dependencies
npm install
```

---

### Step 2: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**.
3. Choose a name (e.g., `sunil-kirana-store`) and set a strong database password.
4. Select a region close to your users (e.g. `ap-south-1` Mumbai for India).
5. Once your project is created, navigate to **Project Settings &rarr; API**.
6. Copy the following two values:
   - **Project URL** (e.g., `https://xyzprojectref.supabase.co`)
   - **Project API Keys &rarr; anon / public**

---

### Step 3: Run Database Migrations and Seed Data

You have two convenient options to run the database setup:

#### Option A (Turnkey — Recommended):
1. In your Supabase Dashboard, open the **SQL Editor** from the left navigation.
2. Click **New query**.
3. Open the file [`supabase/setup_guide.sql`](file:///c:/Users/Lenovo/Desktop/sunil%20kirana%20store/supabase/setup_guide.sql) in this repository and copy its entire contents.
4. Paste it into the SQL Editor and click **Run**.
5. This automatically:
   - Creates `categories`, `products`, and `admin_users` tables.
   - Configures `updated_at` automatic timestamps and indexes.
   - Configures the `public.is_admin()` helper function.
   - Enables Row Level Security (RLS) on all tables.
   - Sets up the `product-images` storage bucket (public read, authenticated admin write).
   - Populates the 15 department aisles and authentic sample grocery items.

#### Option B (Separate Migration & Seed):
1. Run [`supabase/migrations/20261024000000_init_kirana_schema.sql`](file:///c:/Users/Lenovo/Desktop/sunil%20kirana%20store/supabase/migrations/20261024000000_init_kirana_schema.sql) in the SQL Editor.
2. Run [`supabase/seed.sql`](file:///c:/Users/Lenovo/Desktop/sunil%20kirana%20store/supabase/seed.sql) in the SQL Editor.

---

### Step 4: Create the Initial Administrator Account

In accordance with security requirements, public administrator sign-up is disabled. You must create the initial administrator via trusted setup:

1. In your Supabase Dashboard, go to **Authentication &rarr; Users**.
2. Click **Add User &rarr; Create User**.
3. Enter your administrator email (e.g. `admin@sunilkirana.com`) and choose a strong password.
4. Click **Create User**.
5. In the users table, copy the newly created user's **User UID** (a UUID like `e2a45678-1234-4567-89ab-cdef01234567`).
6. Go back to the **SQL Editor** in Supabase and run:

```sql
INSERT INTO public.admin_users (user_id, email, role)
VALUES (
  'PASTE_YOUR_COPIED_USER_UUID_HERE',
  'admin@sunilkirana.com',
  'admin'
)
ON CONFLICT (user_id) DO NOTHING;
```

Your account is now registered in the administrative allowlist and authorized to access the dashboard!

---

### Step 5: Configure Environment Variables

Create a `.env` file in the root of the project (copying from `.env.example`):

```bash
# In your terminal
cp .env.example .env
```

Open `.env` and fill in your Supabase credentials:

```env
# Supabase Project URL
VITE_SUPABASE_URL=https://your-project-ref.supabase.co

# Supabase Anonymous / Public Key
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-key-here
```

> **Note**: `.env` is automatically ignored in `.gitignore` to prevent leaking credentials.

---

### Step 6: Start the Development Server

```bash
npm run dev
```

The application will be accessible at:
- **Public Storefront**: [http://localhost:5173/](http://localhost:5173/)
- **Admin Login**: [http://localhost:5173/admin/login](http://localhost:5173/admin/login)

---

## 🔒 Security & Row Level Security (RLS) Rules

| Table / Resource | Anonymous Public User | Authenticated Non-Admin | Authenticated Admin |
| :--- | :--- | :--- | :--- |
| **`categories`** | Read `is_active = true` only | Read `is_active = true` only | Full Access (SELECT, INSERT, UPDATE, DELETE) |
| **`products`** | Read `is_active = true` only | Read `is_active = true` only | Full Access (SELECT, INSERT, UPDATE, DELETE) |
| **`admin_users`** | No Access | No Access | Read allowlist only |
| **Storage (`product-images`)** | Public read (SELECT) | Public read (SELECT) | Upload, Replace, Delete images |

- **No Backdoors**: No hardcoded credentials exist in source code.
- **Client Elevation Prevented**: Ordinary frontend clients cannot modify the `admin_users` table directly.
- **Data Protection**: Zero pricing or payment fields exist in the schema, matching store requirements.

---

## 📱 Admin Route Index

| Route | Description | Protection |
| :--- | :--- | :--- |
| `/admin/login` | Administrator sign-in with email & password | Public |
| `/admin` | Summary metrics (Total, Published, Drafts, Aisles) & recent product logs | Protected (Requires admin session) |
| `/admin/products` | Complete inventory management, search, filters & inline toggles | Protected (Requires admin session) |
| `/admin/products/new` | Add product with image upload, pack size & variants | Protected (Requires admin session) |
| `/admin/products/:id/edit` | Edit existing product details & replace photographs | Protected (Requires admin session) |
| `/admin/categories` | Department aisle manager with orphan-product safety checks | Protected (Requires admin session) |

---

## 🚢 Production Build & Deployment

```bash
# Verify TypeScript and build production bundle
npm run build

# Preview production build locally
npm run preview
```

### Deploying to Vercel / Netlify / Cloudflare Pages:
1. Push the repository to GitHub/GitLab.
2. Import the project in your hosting provider (Vercel, Netlify, Cloudflare Pages).
3. Set the build command to `npm run build` and output directory to `dist`.
4. In your hosting dashboard, add the environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Configure client-side routing rewrites:
   - **For Vercel**: `vercel.json` with rewrites `[{"source": "/(.*)", "destination": "/index.html"}]`
   - **For Netlify**: `_redirects` file with `/*  /index.html  200`

---

## ❓ Troubleshooting

### 1. "Database Setup Notice" or "Supabase Not Configured"
- Make sure you created `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Restart the Vite development server (`npm run dev`) after creating or editing `.env`.

### 2. "Login successful, but this account is not registered in the admin_users allowlist"
- The account was authenticated in Supabase, but its user UUID has not yet been added to the `admin_users` table.
- Run the SQL query in **Step 4** with the user's UUID in the Supabase SQL editor.

### 3. "Image upload failed: Bucket not found or access denied"
- Ensure that the bucket `product-images` exists and is set to **Public** in **Supabase Dashboard &rarr; Storage**.
- Ensure that the storage RLS policies in `supabase/setup_guide.sql` have been executed.

### 4. "Cannot delete category: X products are currently assigned"
- By design, you cannot delete a category that still contains products to prevent orphaned items.
- Edit or delete the assigned products first, or reassign them to a different department aisle.

---

## 📜 Credits & License

- **Website Development & Visual Design**: [Rynostar Technologies](https://rynostar.xo.je)
- **Store Operations**: Sunil Kirana Store, Near Sabji Mandi, Salempur, Uttar Pradesh.
- **License**: Private & Proprietary to Sunil Kirana Store.
