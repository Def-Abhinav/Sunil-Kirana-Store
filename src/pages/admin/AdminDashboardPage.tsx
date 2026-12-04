import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllProductsAdmin } from "../../services/productService";
import { getAllCategoriesAdmin } from "../../services/categoryService";
import { Product, Category } from "../../types";
import {
  Package,
  CheckCircle2,
  EyeOff,
  FolderTree,
  PlusCircle,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Edit,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

export const AdminDashboardPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Failed to load dashboard metrics from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.available).length;
  const hiddenProducts = products.filter((p) => !p.available).length;
  const totalCategories = categories.length;
  const activeCategories = categories.filter((c) => c.isActive).length;

  const recentProducts = [...products]
    .sort((a, b) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
            Store Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-700 mt-1">
            Live grocery inventory summary and catalogue shortcuts.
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
      {error && (
        <div className="bg-tomato-50 border border-tomato-200 rounded-2xl p-4 text-xs sm:text-sm text-tomato-600 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="block font-semibold">Database Connection Warning</strong>
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="text-xs font-semibold underline shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl p-5 border border-line shadow-soft-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Total Products
            </span>
            <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center border border-line shrink-0">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              {loading ? "—" : totalProducts}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1">Items in catalogue</p>
          </div>
          <div className="mt-3 pt-3 border-t border-line text-xs font-semibold text-forest-800">
            <Link to="/admin/products" className="hover:underline inline-flex items-center gap-1">
              <span>Manage all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-line shadow-soft-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Published Live
            </span>
            <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-700 flex items-center justify-center border border-line shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              {loading ? "—" : publishedProducts}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1">Visible on storefront</p>
          </div>
          <div className="mt-3 pt-3 border-t border-line text-xs font-semibold text-forest-700">
            <a
              href="/#products"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline inline-flex items-center gap-1"
            >
              <span>View storefront</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-line shadow-soft-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Hidden / Drafts
            </span>
            <div className="w-9 h-9 rounded-xl bg-mango-50 text-mango-700 flex items-center justify-center border border-mango-200 shrink-0">
              <EyeOff className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              {loading ? "—" : hiddenProducts}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1">Hidden from public view</p>
          </div>
          <div className="mt-3 pt-3 border-t border-line text-xs font-semibold text-mango-700">
            <Link to="/admin/products" className="hover:underline inline-flex items-center gap-1">
              <span>Review drafts</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-line shadow-soft-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Categories
            </span>
            <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center border border-line shrink-0">
              <FolderTree className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              {loading ? "—" : totalCategories}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1">
              {activeCategories} active departments
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-line text-xs font-semibold text-forest-800">
            <Link to="/admin/categories" className="hover:underline inline-flex items-center gap-1">
              <span>Manage categories</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Zero-Price Storefront Reminder Banner */}
      <div className="bg-forest-800 text-white rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="max-w-xl space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-mango-400">
            Zero-Price Enquiry Model
          </span>
          <h2 className="text-lg font-bold text-white">
            Catalogue Synced with Public Storefront
          </h2>
          <p className="text-xs sm:text-sm text-cream-100/85 leading-relaxed">
            No pricing or MRP is listed publicly. Shoppers add items to their cart and confirm availability directly via WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <Link
            to="/admin/products/new"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white hover:bg-cream-100 text-charcoal-900 font-semibold text-xs sm:text-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-forest-800" />
            <span>Add Product</span>
          </Link>
          <Link
            to="/admin/categories"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs sm:text-sm transition-colors border border-forest-700"
          >
            <FolderTree className="w-4 h-4 text-mango-400" />
            <span>Categories</span>
          </Link>
        </div>
      </div>

      {/* Recently Updated Products */}
      <div className="bg-white rounded-2xl border border-line shadow-soft-sm overflow-hidden">
        <div className="p-5 border-b border-line flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-charcoal-900">
              Recently Updated Products
            </h2>
            <p className="text-xs text-charcoal-700 mt-0.5">
              Latest items modified in your catalogue.
            </p>
          </div>
          <Link
            to="/admin/products"
            className="text-xs font-semibold text-forest-800 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>View All ({products.length})</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-charcoal-700 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-forest-700" />
            <span className="text-xs font-medium">Loading recent products...</span>
          </div>
        ) : recentProducts.length === 0 ? (
          <div className="p-12 text-center text-charcoal-700">
            <Package className="w-10 h-10 mx-auto text-charcoal-700/40 mb-2" />
            <p className="text-sm font-semibold text-charcoal-900">No products found</p>
            <p className="text-xs text-charcoal-700 mt-1">
              Start adding grocery items to your store catalogue.
            </p>
            <Link
              to="/admin/products/new"
              className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-forest-800 text-white text-xs font-semibold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add First Product</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {recentProducts.map((p) => (
              <div
                key={p.id}
                className="p-4 sm:px-5 flex items-center justify-between gap-4 hover:bg-cream-50 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-cover bg-cream-100 border border-line shrink-0"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs sm:text-sm font-semibold text-charcoal-900 truncate">
                        {p.name}
                      </h3>
                      {p.featured && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-mango-100 text-mango-800 shrink-0">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-charcoal-700 mt-0.5">
                      <span className="font-medium text-forest-700">
                        {p.categoryName || p.category}
                      </span>
                      {p.brand && (
                        <>
                          <span>•</span>
                          <span>{p.brand}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>Pack: {p.packSize}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      p.available
                        ? "bg-forest-50 text-forest-700 border border-forest-200"
                        : "bg-mango-100 text-mango-800 border border-mango-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        p.available ? "bg-forest-500" : "bg-mango-600"
                      }`}
                    />
                    <span>{p.available ? "Published" : "Draft"}</span>
                  </span>

                  <Link
                    to={`/admin/products/${p.id}/edit`}
                    className="w-9 h-9 rounded-xl bg-white hover:bg-cream-100 text-charcoal-900 border border-line flex items-center justify-center transition-colors"
                    title={`Edit ${p.name}`}
                    aria-label={`Edit ${p.name}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
