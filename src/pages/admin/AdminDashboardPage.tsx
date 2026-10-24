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
  Sparkles,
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

  // Compute live metrics from database records
  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.available).length;
  const hiddenProducts = products.filter((p) => !p.available).length;
  const totalCategories = categories.length;
  const activeCategories = categories.filter((c) => c.isActive).length;

  // Recently updated products (top 6)
  const recentProducts = [...products]
    .sort((a, b) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-forest-800/10">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-white px-3 py-1 rounded-full border border-forest-800/15 inline-flex items-center gap-1.5 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-fresh"></span>
            <span>Live Database Overview</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-forest-950 mt-2 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-700 mt-1">
            Real-time grocery inventory summary and catalogue controls.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-forest-50 text-forest-900 border border-forest-800/20 text-xs font-bold transition-all shadow-nav-btn disabled:opacity-50"
            title="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-fresh" : ""}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold shadow-soft transition-all border border-forest-700"
          >
            <PlusCircle className="w-4 h-4 text-mango-300" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Error Notification */}
      {error && (
        <div className="bg-tomato-50 border border-tomato-200 rounded-2xl p-4 text-xs sm:text-sm text-tomato-600 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-tomato-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="block font-bold">Database Connection Warning</strong>
            <span>{error}</span>
          </div>
          <button
            onClick={fetchData}
            className="text-xs font-bold underline text-tomato-700 hover:text-tomato-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Products */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest-800/15 shadow-soft-sm relative overflow-hidden group hover:border-forest-600 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-charcoal-700">
              Total Products
            </span>
            <div className="w-10 h-10 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center border border-forest-200">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl sm:text-4xl font-black text-forest-950 tracking-tight">
              {loading ? "..." : totalProducts}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1 font-medium">
              Items registered in inventory
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-800/10 flex items-center justify-between text-xs font-bold text-forest-800">
            <Link to="/admin/products" className="hover:underline flex items-center gap-1">
              <span>Manage all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Published Products */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest-800/15 shadow-soft-sm relative overflow-hidden group hover:border-fresh transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-charcoal-700">
              Published Live
            </span>
            <div className="w-10 h-10 rounded-2xl bg-forest-100 text-fresh flex items-center justify-center border border-forest-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl sm:text-4xl font-black text-forest-900 tracking-tight">
              {loading ? "..." : publishedProducts}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1 font-medium">
              Visible on public website
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-800/10 flex items-center justify-between text-xs font-bold text-fresh">
            <a href="/#products" target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
              <span>View storefront</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Hidden / Draft Products */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest-800/15 shadow-soft-sm relative overflow-hidden group hover:border-mango-500 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-charcoal-700">
              Hidden / Drafts
            </span>
            <div className="w-10 h-10 rounded-2xl bg-mango-50 text-mango-600 flex items-center justify-center border border-mango-200">
              <EyeOff className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl sm:text-4xl font-black text-forest-950 tracking-tight">
              {loading ? "..." : hiddenProducts}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1 font-medium">
              Hidden from public browsing
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-800/10 flex items-center justify-between text-xs font-bold text-mango-700">
            <Link to="/admin/products" className="hover:underline flex items-center gap-1">
              <span>Review drafts</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Total Categories */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest-800/15 shadow-soft-sm relative overflow-hidden group hover:border-forest-600 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-charcoal-700">
              Categories
            </span>
            <div className="w-10 h-10 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center border border-forest-200">
              <FolderTree className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl sm:text-4xl font-black text-forest-950 tracking-tight">
              {loading ? "..." : totalCategories}
            </span>
            <p className="text-[11px] text-charcoal-700 mt-1 font-medium">
              {activeCategories} active department aisles
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-forest-800/10 flex items-center justify-between text-xs font-bold text-forest-800">
            <Link to="/admin/categories" className="hover:underline flex items-center gap-1">
              <span>Manage categories</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Action Banner */}
      <div className="bg-forest-900 text-cream-100 rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-forest-800">
        <div className="max-w-xl space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest-800 text-mango-300 text-[11px] font-bold uppercase tracking-wider border border-forest-700">
            <Sparkles className="w-3 h-3" />
            <span>Storefront Rule</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-cream-100">
            Zero-Price kirana Experience Intact
          </h2>
          <p className="text-xs sm:text-sm text-cream-200/80 leading-relaxed">
            All prices and MRP remain strictly unlisted on the public catalogue. Customers add products to their enquiry list and submit their order directly on WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Link
            to="/admin/products/new"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-mango-400 hover:bg-mango-300 text-forest-950 font-black text-xs sm:text-sm transition-all shadow-soft"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Product</span>
          </Link>
          <Link
            to="/admin/categories"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-xs sm:text-sm transition-all border border-forest-700"
          >
            <FolderTree className="w-4 h-4 text-mango-400" />
            <span>Categories</span>
          </Link>
        </div>
      </div>

      {/* Recently Updated Products Section */}
      <div className="bg-white rounded-3xl border border-forest-800/15 shadow-soft-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-forest-800/10 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-forest-950">
              Recently Updated Products
            </h2>
            <p className="text-xs text-charcoal-700 mt-0.5">
              Latest items modified in your Kirana catalogue.
            </p>
          </div>
          <Link
            to="/admin/products"
            className="text-xs font-bold text-forest-800 hover:text-forest-950 underline inline-flex items-center gap-1"
          >
            <span>View All ({products.length})</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-charcoal-700 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-forest-700" />
            <span className="text-xs font-semibold">Loading recent products...</span>
          </div>
        ) : recentProducts.length === 0 ? (
          <div className="p-12 text-center text-charcoal-700">
            <Package className="w-10 h-10 mx-auto text-forest-400 mb-2 opacity-50" />
            <p className="text-sm font-bold text-forest-950">No products found</p>
            <p className="text-xs text-charcoal-700/80 mt-1">
              Start adding grocery items to your store catalogue.
            </p>
            <Link
              to="/admin/products/new"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add First Product</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-forest-800/10">
            {recentProducts.map((p) => (
              <div
                key={p.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-cream-50/50 transition-colors"
              >
                {/* Thumbnail & Product Details */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-cream-100 overflow-hidden flex-shrink-0 border border-forest-800/10 p-1">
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
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs sm:text-sm font-bold text-forest-950 truncate">
                        {p.name}
                      </h3>
                      {p.featured && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-mango-200 text-forest-950">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-charcoal-700 mt-0.5">
                      <span className="font-semibold text-forest-800">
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

                {/* Status & Edit Action */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold ${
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
                  </span>

                  <Link
                    to={`/admin/products/${p.id}/edit`}
                    className="p-2 rounded-xl bg-white hover:bg-forest-100 text-forest-900 border border-forest-800/15 shadow-2xs transition-colors"
                    title={`Edit ${p.name}`}
                  >
                    <Edit className="w-3.5 h-3.5" />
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
