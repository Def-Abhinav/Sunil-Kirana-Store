import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  getAllProductsAdmin,
  deleteProduct,
  toggleProductStatus,
  toggleProductFeatured,
} from "../../services/productService";
import { getAllCategoriesAdmin } from "../../services/categoryService";
import { Product, Category } from "../../types";
import {
  Package,
  PlusCircle,
  Search,
  X,
  Filter,
  Edit,
  Trash2,
  CheckCircle2,
  EyeOff,
  Sparkles,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { ConfirmModal } from "../../components/admin/ConfirmModal";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "featured">("all");

  // Deletion modal state
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Status toggle in-flight tracker
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodList, catList] = await Promise.all([
        getAllProductsAdmin(),
        getAllCategoriesAdmin(),
      ]);
      setProducts(prodList);
      setCategories(catList);
    } catch (err: any) {
      console.error("Error loading products:", err);
      setError(err.message || "Failed to load products from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered products calculation
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (selectedCategory !== "all") {
        if (p.categoryId !== selectedCategory && p.category !== selectedCategory) {
          return false;
        }
      }

      // Status filter
      if (statusFilter === "published" && !p.available) return false;
      if (statusFilter === "draft" && p.available) return false;
      if (statusFilter === "featured" && !p.featured) return false;

      // Search query
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = p.brand ? p.brand.toLowerCase().includes(q) : false;
        const matchesDesc = p.shortDescription ? p.shortDescription.toLowerCase().includes(q) : false;
        const matchesKeywords = p.searchKeywords
          ? p.searchKeywords.some((k) => k.toLowerCase().includes(q))
          : false;

        if (!matchesName && !matchesBrand && !matchesDesc && !matchesKeywords) {
          return false;
        }
      }

      return true;
    });
  }, [products, selectedCategory, statusFilter, searchQuery]);

  // Handle inline publication toggle
  const handleToggleStatus = async (product: Product) => {
    const newStatus = !product.available;
    setTogglingId(product.id);
    setActionError(null);
    try {
      await toggleProductStatus(product.id, newStatus);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, available: newStatus } : p))
      );
    } catch (err: any) {
      setActionError(`Could not update status: ${err.message}`);
    } finally {
      setTogglingId(null);
    }
  };

  // Handle inline featured toggle
  const handleToggleFeatured = async (product: Product) => {
    const newFeatured = !product.featured;
    setTogglingId(product.id);
    setActionError(null);
    try {
      await toggleProductFeatured(product.id, newFeatured);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, featured: newFeatured } : p))
      );
    } catch (err: any) {
      setActionError(`Could not update featured flag: ${err.message}`);
    } finally {
      setTogglingId(null);
    }
  };

  // Handle delete execution
  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteProduct(productToDelete.id, productToDelete.imagePath);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setProductToDelete(null);
    } catch (err: any) {
      setActionError(`Failed to delete product: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
            Inventory ({products.length})
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1 tracking-tight">
            Manage Products
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-700 mt-1">
            Create, update, publish, or remove items from the store catalogue.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white hover:bg-cream-50 text-charcoal-900 border border-line text-xs font-semibold transition-colors shadow-nav-btn disabled:opacity-50"
            title="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-forest-700" : ""}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs sm:text-sm font-semibold shadow-soft-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-mango-400" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Error Notice */}
      {(error || actionError) && (
        <div className="bg-tomato-50 border border-tomato-200 rounded-2xl p-4 text-xs sm:text-sm text-tomato-600 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-tomato-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="block font-semibold">Action Error</strong>
            <span>{actionError || error}</span>
          </div>
          {error ? (
            <button type="button" onClick={fetchData} className="text-xs font-semibold underline">
              Retry
            </button>
          ) : (
            <button type="button" onClick={() => setActionError(null)} className="text-xs font-semibold underline">
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Filter and Search Controls */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-line shadow-soft-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
          {/* Search Box */}
          <div className="md:col-span-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-700" />
            <input
              type="text"
              placeholder="Search by name, brand, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/50 font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-charcoal-700 hover:text-charcoal-950"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-6">
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full py-2.5 px-3.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/50 appearance-none font-semibold"
              >
                <option value="all">All Categories ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-forest-700">
                <Filter className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="pt-3 border-t border-forest-800/10 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              statusFilter === "all"
                ? "bg-forest-800 text-white shadow-soft-sm"
                : "bg-cream-50 hover:bg-cream-100 text-charcoal-900 border border-forest-800/15"
            }`}
          >
            All Products ({products.length})
          </button>
          <button
            onClick={() => setStatusFilter("published")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === "published"
                ? "bg-forest-700 text-white shadow-soft-sm"
                : "bg-cream-50 hover:bg-cream-100 text-charcoal-900 border border-forest-800/15"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Published ({products.filter((p) => p.available).length})</span>
          </button>
          <button
            onClick={() => setStatusFilter("draft")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === "draft"
                ? "bg-mango-500 text-charcoal-900 shadow-soft-sm"
                : "bg-cream-50 hover:bg-cream-100 text-charcoal-900 border border-forest-800/15"
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Draft / Hidden ({products.filter((p) => !p.available).length})</span>
          </button>
          <button
            onClick={() => setStatusFilter("featured")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === "featured"
                ? "bg-forest-950 text-mango-300 shadow-soft-sm"
                : "bg-cream-50 hover:bg-cream-100 text-charcoal-900 border border-forest-800/15"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-mango-400" />
            <span>Featured Popular ({products.filter((p) => p.featured).length})</span>
          </button>
        </div>
      </div>

      {/* Products Table (Desktop) & Cards (Mobile) */}
      <div className="bg-white rounded-2xl border border-line shadow-soft-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-charcoal-700 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-forest-700" />
            <span className="text-sm font-bold text-forest-950">Loading product catalogue...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-16 text-center text-charcoal-700">
            <Package className="w-12 h-12 mx-auto text-forest-400 mb-3 opacity-50" />
            <h3 className="text-base font-bold text-forest-950">No products match your filters</h3>
            <p className="text-xs text-charcoal-700/80 mt-1 max-w-sm mx-auto">
              Try adjusting your search terms, changing the category, or clearing status filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setStatusFilter("all");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-forest-50 text-forest-800 text-xs font-bold hover:bg-forest-100 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-50/80 text-forest-950 uppercase tracking-wider font-extrabold border-b border-forest-800/10">
                  <tr>
                    <th scope="col" className="py-3.5 px-4">Product Details</th>
                    <th scope="col" className="py-3.5 px-4">Category</th>
                    <th scope="col" className="py-3.5 px-4">Pack Size</th>
                    <th scope="col" className="py-3.5 px-4 text-center">Featured</th>
                    <th scope="col" className="py-3.5 px-4 text-center">Status</th>
                    <th scope="col" className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-800/10">
                  {filteredProducts.map((p) => {
                    const isToggling = togglingId === p.id;
                    return (
                      <tr key={p.id} className="hover:bg-cream-50/40 transition-colors">
                        {/* Product Details & Thumbnail */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-cream-100 flex-shrink-0 overflow-hidden border border-forest-800/10 p-1">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-full h-full object-cover rounded-lg"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                                }}
                              />
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <h4 className="font-bold text-forest-950 text-xs sm:text-sm truncate">
                                {p.name}
                              </h4>
                              {p.brand && (
                                <span className="text-[11px] font-semibold text-charcoal-700 block truncate">
                                  {p.brand}
                                </span>
                              )}
                              <span className="text-[10px] text-charcoal-700/60 font-mono block truncate">
                                /{p.slug}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-semibold bg-forest-50 text-forest-900 border border-forest-800/10">
                            {p.categoryName || p.category}
                          </span>
                        </td>

                        {/* Pack Size */}
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-charcoal-800">
                            {p.packSize}
                          </span>
                          {p.variants && p.variants.length > 1 && (
                            <span className="block text-[10px] text-charcoal-700/70">
                              +{p.variants.length - 1} other variants
                            </span>
                          )}
                        </td>

                        {/* Featured Toggle */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => handleToggleFeatured(p)}
                            disabled={isToggling}
                            className={`p-1.5 rounded-xl border transition-all ${
                              p.featured
                                ? "bg-mango-100 text-forest-950 border-mango-400 shadow-soft-sm"
                                : "bg-white text-charcoal-700/40 border-forest-800/10 hover:text-charcoal-800"
                            }`}
                            title={p.featured ? "Featured on homepage" : "Set as featured"}
                          >
                            <Sparkles className="w-4 h-4" />
                          </button>
                        </td>

                        {/* Status Toggle (Published / Hidden) */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => handleToggleStatus(p)}
                            disabled={isToggling}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                              p.available
                                ? "bg-forest-100 text-fresh border border-forest-300 hover:bg-forest-200"
                                : "bg-mango-100 text-mango-800 border border-mango-300 hover:bg-mango-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                p.available ? "bg-fresh" : "bg-mango-600"
                              }`}
                            ></span>
                            <span>{p.available ? "Published" : "Draft"}</span>
                          </button>
                        </td>

                        {/* Actions (Edit / Delete) */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/admin/products/${p.id}/edit`}
                              className="p-2 rounded-xl bg-white hover:bg-forest-50 text-forest-900 border border-forest-800/15 shadow-soft-sm transition-colors"
                              title="Edit product"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>

                            <button
                              onClick={() => setProductToDelete(p)}
                              className="p-2 rounded-xl bg-white hover:bg-tomato-50 text-tomato-500 border border-tomato-200 shadow-soft-sm transition-colors"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View (No Horizontal Scroll) */}
            <div className="md:hidden divide-y divide-forest-800/10">
              {filteredProducts.map((p) => (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 rounded-xl bg-cream-100 flex-shrink-0 overflow-hidden border border-forest-800/10 p-1">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover rounded-lg"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-forest-950 text-sm leading-tight">
                        {p.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-charcoal-700">
                        {p.brand && <span className="font-semibold">{p.brand}</span>}
                        <span>•</span>
                        <span className="text-forest-800 font-medium">
                          {p.categoryName || p.category}
                        </span>
                        <span>•</span>
                        <span>{p.packSize}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-forest-800/5">
                    {/* Status badges */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleStatus(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          p.available
                            ? "bg-forest-100 text-fresh border border-forest-300"
                            : "bg-mango-100 text-mango-800 border border-mango-300"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.available ? "bg-fresh" : "bg-mango-600"
                          }`}
                        ></span>
                        <span>{p.available ? "Published" : "Draft"}</span>
                      </button>

                      <button
                        onClick={() => handleToggleFeatured(p)}
                        className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 ${
                          p.featured
                            ? "bg-mango-100 text-forest-950 border-mango-400"
                            : "bg-white text-charcoal-700 border-forest-800/10"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-mango-500" />
                        <span className="text-[10px]">{p.featured ? "Featured" : "Standard"}</span>
                      </button>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/admin/products/${p.id}/edit`}
                        className="p-2 rounded-xl bg-white text-forest-900 border border-forest-800/15"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => setProductToDelete(p)}
                        className="p-2 rounded-xl bg-white text-tomato-500 border border-tomato-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!productToDelete}
        title="Delete Product?"
        message={`Are you sure you want to permanently delete "${productToDelete?.name}"? This action removes the product from the live store and cleans up associated image storage.`}
        confirmLabel="Delete Product"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setProductToDelete(null)}
      />
    </div>
  );
};
