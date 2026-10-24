import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  getProductById,
  createProduct,
  updateProduct,
} from "../../services/productService";
import { getAllCategoriesAdmin } from "../../services/categoryService";
import { Category, ProductFormData } from "../../types";
import { ImageUploadZone } from "../../components/admin/ImageUploadZone";
import {
  Package,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  Tag,
  Hash,
  Eye,
  Plus,
  Loader2,
  FolderTree,
} from "lucide-react";

export const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();

  // Categories list for dropdown
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(isEditing);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [packSize, setPackSize] = useState("1 unit");
  const [variantsString, setVariantsString] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [keywordsString, setKeywordsString] = useState("");

  // Image Upload State
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | undefined>(undefined);
  const [currentImagePath, setCurrentImagePath] = useState<string | undefined>(undefined);

  // Load existing product if in edit mode, plus all categories
  useEffect(() => {
    const loadFormData = async () => {
      try {
        const catList = await getAllCategoriesAdmin();
        setCategories(catList);

        if (catList.length > 0 && !categoryId) {
          setCategoryId(catList[0].id);
        }

        if (isEditing && id) {
          const product = await getProductById(id);
          if (!product) {
            setErrorMessage("Product not found or has been deleted.");
            return;
          }

          setName(product.name);
          setSlug(product.slug);
          setCategoryId(product.categoryId || (catList.find((c) => c.slug === product.category)?.id || ""));
          setBrand(product.brand || "");
          setSubcategory(product.subcategory || "");
          setPackSize(product.packSize || "1 unit");
          setVariantsString(product.variants ? product.variants.join(", ") : "");
          setDescription(product.shortDescription || "");
          setIsFeatured(product.featured);
          setIsActive(product.available);
          setSortOrder(product.sortOrder || 0);
          setKeywordsString(product.searchKeywords ? product.searchKeywords.join(", ") : "");
          setCurrentImageUrl(product.image);
          setCurrentImagePath(product.imagePath);
        }
      } catch (err: any) {
        console.error("Error loading form data:", err);
        setErrorMessage(err.message || "Failed to load product details.");
      } finally {
        setIsLoadingData(false);
      }
    };

    loadFormData();
  }, [id, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Form Validations
    if (!name.trim()) {
      setErrorMessage("Product name is required.");
      return;
    }

    if (!categoryId) {
      setErrorMessage("Please select a category.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Parse comma-separated variants
      const variants = variantsString
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      // Parse keywords
      const searchKeywords = keywordsString
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const payload: ProductFormData = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        categoryId: categoryId,
        brand: brand.trim() || undefined,
        subcategory: subcategory.trim() || undefined,
        packSize: packSize.trim() || "1 unit",
        variants: variants.length > 0 ? variants : [packSize.trim() || "1 unit"],
        description: description.trim(),
        imageFile: selectedImageFile,
        currentImagePath: currentImagePath,
        isFeatured: isFeatured,
        isActive: isActive,
        sortOrder: Number(sortOrder) || 0,
        searchKeywords: searchKeywords,
      };

      if (isEditing && id) {
        await updateProduct(id, payload);
        setSuccessMessage("Product updated successfully! Returning to catalogue...");
      } else {
        await createProduct(payload);
        setSuccessMessage("Product saved and added to inventory! Returning to catalogue...");
      }

      setTimeout(() => {
        navigate("/admin/products");
      }, 1200);
    } catch (err: any) {
      console.error("Save error:", err);
      setErrorMessage(err.message || "Failed to save product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingData) {
    return (
      <div className="p-16 text-center text-charcoal-700 flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-forest-700" />
        <span className="text-sm font-bold text-forest-950">Loading product editor...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Navigation Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-forest-800/10">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="p-2 rounded-xl bg-white hover:bg-forest-50 text-forest-900 border border-forest-800/20 shadow-nav-btn transition-colors"
            title="Back to products"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-forest-950 tracking-tight">
              {isEditing ? `Edit Product: ${name || "Item"}` : "Add New Grocery Product"}
            </h1>
            <p className="text-xs text-charcoal-700 mt-0.5">
              Fill in the grocery details below. Real-time updates appear on the storefront.
            </p>
          </div>
        </div>

        <Link
          to="/admin/products"
          className="text-xs font-bold text-forest-800 hover:underline hidden sm:block"
        >
          Cancel
        </Link>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="bg-forest-100 border border-forest-300 rounded-2xl p-4 text-xs sm:text-sm text-fresh font-bold flex items-center gap-3 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-fresh flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div className="bg-tomato-50 border border-tomato-200 rounded-2xl p-4 text-xs sm:text-sm text-tomato-600 font-medium flex items-center gap-3 animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 text-tomato-500 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Product Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Basic Information & Attributes */}
          <div className="lg:col-span-7 space-y-5 bg-white p-5 sm:p-7 rounded-3xl border border-forest-800/15 shadow-soft-sm">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-forest-800 border-b border-forest-800/10 pb-2 flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>Core Details</span>
            </h2>

            {/* Product Name */}
            <div>
              <label
                htmlFor="prod-name"
                className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
              >
                Product Name <span className="text-tomato-500">*</span>
              </label>
              <input
                id="prod-name"
                type="text"
                required
                placeholder="e.g. Aashirvaad Shudh Chakki Atta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-semibold"
              />
            </div>

            {/* Category & Subcategory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="prod-category"
                    className="block text-xs font-bold uppercase tracking-wider text-forest-950"
                  >
                    Category <span className="text-tomato-500">*</span>
                  </label>
                  <Link
                    to="/admin/categories"
                    target="_blank"
                    className="text-[10px] text-forest-700 hover:underline font-bold"
                  >
                    + Manage
                  </Link>
                </div>
                <select
                  id="prod-category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-semibold"
                >
                  <option value="" disabled>Select Department Aisle</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prod-brand"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
                >
                  Brand (Optional)
                </label>
                <input
                  id="prod-brand"
                  type="text"
                  placeholder="e.g. Tata, Fortune, Everest"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-medium"
                />
              </div>
            </div>

            {/* Subcategory & URL Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prod-subcategory"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
                >
                  Subcategory
                </label>
                <input
                  id="prod-subcategory"
                  type="text"
                  placeholder="e.g. Atta & Flours, Whole Spices"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-medium"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-slug"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
                >
                  URL Slug (Auto-generated)
                </label>
                <input
                  id="prod-slug"
                  type="text"
                  placeholder="auto-generated-from-name"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-xs font-mono text-charcoal-700 bg-cream-50/40"
                />
              </div>
            </div>

            {/* Pack Size & Additional Variants */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prod-pack-size"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
                >
                  Default Pack Size / Variant
                </label>
                <input
                  id="prod-pack-size"
                  type="text"
                  placeholder="e.g. 1 kg, 500g, 5 L"
                  value={packSize}
                  onChange={(e) => setPackSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-medium"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-variants"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
                >
                  Available Variants (Comma-separated)
                </label>
                <input
                  id="prod-variants"
                  type="text"
                  placeholder="e.g. 500g, 1 kg, 5 kg"
                  value={variantsString}
                  onChange={(e) => setVariantsString(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-medium"
                />
              </div>
            </div>

            {/* Product Description */}
            <div>
              <label
                htmlFor="prod-desc"
                className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
              >
                Description / Highlights
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                placeholder="Freshly ground whole wheat atta from premium golden grains..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-medium resize-y"
              />
            </div>

            {/* Search Keywords */}
            <div>
              <label
                htmlFor="prod-keywords"
                className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
              >
                Search Keywords (Comma-separated)
              </label>
              <input
                id="prod-keywords"
                type="text"
                placeholder="e.g. atta, gehu, aashirvaad, roti, chakki"
                value={keywordsString}
                onChange={(e) => setKeywordsString(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-xs text-charcoal-700 bg-cream-50/40 font-medium"
              />
              <span className="text-[10px] text-charcoal-700/60 mt-1 block">
                Helps customers easily discover this item using the storefront search bar.
              </span>
            </div>
          </div>

          {/* Right Column: Image Upload & Visibility Controls */}
          <div className="lg:col-span-5 space-y-6">
            {/* Photograph Upload Card */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-forest-800/15 shadow-soft-sm space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-forest-800 flex items-center justify-between border-b border-forest-800/10 pb-2">
                <span>Product Photograph</span>
                <span className="text-[11px] font-bold text-forest-700">Max 5 MB</span>
              </h2>

              <ImageUploadZone
                currentImageUrl={currentImageUrl}
                onFileSelect={(file) => setSelectedImageFile(file)}
                disabled={isSubmitting}
              />
            </div>

            {/* Publication & Feature Controls */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-forest-800/15 shadow-soft-sm space-y-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-forest-800 border-b border-forest-800/10 pb-2">
                Visibility & Display Order
              </h2>

              {/* Published Toggle */}
              <label className="flex items-center justify-between p-3 rounded-2xl bg-cream-50/60 border border-forest-800/10 cursor-pointer hover:bg-forest-50/50 transition-colors">
                <div>
                  <span className="text-xs font-bold text-forest-950 block">
                    Publish to Storefront
                  </span>
                  <span className="text-[11px] text-charcoal-700 block">
                    When active, customers can discover and enquire about this item.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-5 h-5 rounded text-forest-800 focus:ring-forest-600 accent-forest-800 cursor-pointer"
                />
              </label>

              {/* Featured Toggle */}
              <label className="flex items-center justify-between p-3 rounded-2xl bg-cream-50/60 border border-forest-800/10 cursor-pointer hover:bg-forest-50/50 transition-colors">
                <div>
                  <span className="text-xs font-bold text-forest-950 block flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-mango-500" />
                    <span>Popular / Featured Item</span>
                  </span>
                  <span className="text-[11px] text-charcoal-700 block">
                    Displays on homepage featured highlights and top of catalogue.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-5 h-5 rounded text-mango-500 focus:ring-mango-400 accent-mango-500 cursor-pointer"
                />
              </label>

              {/* Sort Order */}
              <div>
                <label
                  htmlFor="prod-sort"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1"
                >
                  Catalogue Display Order
                </label>
                <input
                  id="prod-sort"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/40 font-semibold"
                />
                <span className="text-[10px] text-charcoal-700/60 mt-1 block">
                  Lower numbers appear first in product browsing lists.
                </span>
              </div>
            </div>

            {/* Zero-Price Confirmation Banner */}
            <div className="bg-forest-950 text-cream-100 p-4 rounded-2xl text-xs space-y-1">
              <span className="font-bold text-mango-300 block">Zero-Price Policy Guarantee</span>
              <p className="text-cream-200/80 leading-relaxed text-[11px]">
                No price fields are stored or requested. Orders and price queries are handled directly via WhatsApp with the customer.
              </p>
            </div>

            {/* Submit Action Buttons */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm shadow-soft hover:shadow-soft-lg transition-all border border-forest-700 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-mango-300" />
                    <span>Saving to Database...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 text-mango-300" />
                    <span>{isEditing ? "Save Changes" : "Save & Publish Product"}</span>
                  </>
                )}
              </button>

              <Link
                to="/admin/products"
                className="w-full text-center py-2 text-xs font-bold text-charcoal-700 hover:text-charcoal-950"
              >
                Cancel and return
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
