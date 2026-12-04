import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  X,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpDown,
  PackageCheck,
  RefreshCw,
} from "lucide-react";
import { Category, Product } from "../../types";
import { ProductCard } from "./ProductCard";

interface ProductCatalogueProps {
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (categorySlug: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onQuickView: (product: Product, selectedVariant: string) => void;
  onAddToCart: (product: Product, selectedVariant: string) => void;
  cartProductIds: Set<string>;
  categories?: Category[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export const ProductCatalogue: React.FC<ProductCatalogueProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onQuickView,
  onAddToCart,
  cartProductIds,
  categories = [],
  loading = false,
  error = null,
  onRetry,
  searchInputRef,
}) => {
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "name-asc" | "name-desc">("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Close mobile filter drawer on Escape
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileFiltersOpen]);

  // Extract unique brands from live products
  const availableBrands = useMemo(() => {
    const brandsSet = new Set<string>();
    products.forEach((p) => {
      if (p.brand) brandsSet.add(p.brand);
    });
    return Array.from(brandsSet).sort();
  }, [products]);

  // Count products per category slug
  const categoryCountMap = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  // Filtering and sorting
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== "all" && p.category !== selectedCategory) {
          return false;
        }
        if (selectedBrand !== "all" && p.brand !== selectedBrand) {
          return false;
        }
        if (searchQuery.trim() !== "") {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = p.name.toLowerCase().includes(q);
          const matchesBrand = p.brand ? p.brand.toLowerCase().includes(q) : false;
          const matchesSubcat = p.subcategory ? p.subcategory.toLowerCase().includes(q) : false;
          const matchesDesc = p.shortDescription.toLowerCase().includes(q);
          const matchesKeywords = p.searchKeywords.some((k) => k.toLowerCase().includes(q));
          if (!matchesName && !matchesBrand && !matchesSubcat && !matchesDesc && !matchesKeywords) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name-asc") return a.name.localeCompare(b.name);
        if (sortBy === "name-desc") return b.name.localeCompare(a.name);
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [products, selectedCategory, selectedBrand, searchQuery, sortBy]);

  const resetAllFilters = () => {
    onSearchChange("");
    setSelectedBrand("all");
    onSelectCategory("all");
    setSortBy("featured");
  };

  const isFiltered =
    selectedCategory !== "all" ||
    selectedBrand !== "all" ||
    searchQuery !== "" ||
    sortBy !== "featured";

  const activeCategoryName =
    categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory;

  const renderFilterSidebarContent = (onAfterSelect?: () => void) => (
    <div className="space-y-6">
      {/* Categories Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-3">
          Categories
        </h3>
        <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              onSelectCategory("all");
              onAfterSelect?.();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "bg-forest-800 text-white font-semibold"
                : "text-charcoal-900 hover:bg-cream-100"
            }`}
          >
            <span>All Categories</span>
            <span
              className={`text-[11px] ${
                selectedCategory === "all" ? "text-mango-300" : "text-charcoal-700"
              }`}
            >
              {products.length}
            </span>
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            const count = categoryCountMap[cat.slug] ?? cat.itemCount ?? 0;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => {
                  onSelectCategory(cat.slug);
                  onAfterSelect?.();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors ${
                  isSelected
                    ? "bg-forest-800 text-white font-semibold"
                    : "text-charcoal-900 hover:bg-cream-100"
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span
                  className={`text-[11px] shrink-0 ${
                    isSelected ? "text-mango-300" : "text-charcoal-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand Filter */}
      <div className="pt-5 border-t border-line">
        <label
          htmlFor="sidebar-brand-select"
          className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-2.5"
        >
          Brand
        </label>
        <select
          id="sidebar-brand-select"
          value={selectedBrand}
          onChange={(e) => {
            setSelectedBrand(e.target.value);
            onAfterSelect?.();
          }}
          className="w-full h-10 px-3 rounded-xl border border-line bg-cream-50 text-xs sm:text-sm text-charcoal-900 font-medium focus:outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
        >
          <option value="all">All Brands ({products.length})</option>
          {availableBrands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Clear Filters */}
      {isFiltered && (
        <div className="pt-4 border-t border-line">
          <button
            type="button"
            onClick={() => {
              resetAllFilters();
              onAfterSelect?.();
            }}
            className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-cream-50 hover:bg-cream-200 text-charcoal-900 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All Filters</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section id="products" className="py-12 md:py-16 bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
            Complete Store Catalogue
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1.5 tracking-tight">
            Browse All Products
          </h2>
          <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
            Search groceries, filter by category or brand, add items to your cart, or enquire directly on WhatsApp.
          </p>
        </div>

        {/* Top Search, Mobile Filter Button & Sort Bar */}
        <div className="bg-cream-100 rounded-2xl p-3.5 sm:p-4 border border-line mb-6">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-700 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search atta, rice, oil, spices, biscuits, brands..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Filter products by keyword"
                className="w-full h-10 pl-10 pr-9 rounded-xl border border-line bg-white text-sm text-charcoal-900 placeholder:text-charcoal-700/70 focus:outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-charcoal-700 hover:text-charcoal-900"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Mobile Filter Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-xl border border-line bg-white hover:bg-cream-50 text-charcoal-900 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4 text-forest-800" />
                <span>Filters</span>
                {(selectedCategory !== "all" || selectedBrand !== "all") && (
                  <span className="w-2 h-2 rounded-full bg-forest-700" />
                )}
              </button>

              {/* Sort Dropdown */}
              <div className="relative flex-1 sm:flex-initial sm:w-52">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="w-full h-10 pl-3.5 pr-9 rounded-xl border border-line bg-white text-xs sm:text-sm text-charcoal-900 font-medium appearance-none focus:outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
                >
                  <option value="featured">Sort: Featured First</option>
                  <option value="name-asc">Sort: Name (A to Z)</option>
                  <option value="name-desc">Sort: Name (Z to A)</option>
                </select>
                <ArrowUpDown className="w-3.5 h-3.5 text-charcoal-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {isFiltered && (
            <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center gap-2 text-xs">
              <span className="text-charcoal-700 font-medium">Active filters:</span>
              {selectedCategory !== "all" && (
                <button
                  type="button"
                  onClick={() => onSelectCategory("all")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-line text-charcoal-900 font-medium hover:border-forest-700/40"
                >
                  <span>Category: {activeCategoryName}</span>
                  <X className="w-3.5 h-3.5 text-charcoal-700" />
                </button>
              )}
              {selectedBrand !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedBrand("all")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-line text-charcoal-900 font-medium hover:border-forest-700/40"
                >
                  <span>Brand: {selectedBrand}</span>
                  <X className="w-3.5 h-3.5 text-charcoal-700" />
                </button>
              )}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-line text-charcoal-900 font-medium hover:border-forest-700/40"
                >
                  <span>Search: “{searchQuery}”</span>
                  <X className="w-3.5 h-3.5 text-charcoal-700" />
                </button>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-forest-800 hover:underline font-semibold ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Error State with Retry */}
        {error && (
          <div className="mb-6 bg-tomato-50 border border-tomato-200 rounded-2xl p-5 text-charcoal-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <strong className="block text-tomato-600 font-semibold text-sm sm:text-base">
                Unable to load store catalogue
              </strong>
              <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed max-w-2xl">
                {error}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
              <a
                href="/admin/login"
                className="inline-flex items-center h-10 px-4 rounded-xl bg-white border border-line text-charcoal-900 text-xs font-semibold hover:bg-cream-50"
              >
                Admin Setup
              </a>
            </div>
          </div>
        )}

        {/* Desktop Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside
            aria-label="Catalogue filters"
            className="hidden lg:block lg:col-span-3 bg-cream-50 rounded-2xl border border-line p-5 sticky top-24"
          >
            {renderFilterSidebarContent()}
          </aside>

          {/* Main Product Grid Area */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-4 text-xs text-charcoal-700">
              <span className="font-semibold text-charcoal-900">
                Showing {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </span>
              <span className="hidden sm:inline">
                Zero-price enquiry catalogue • Confirm rates on WhatsApp
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 animate-pulse">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-cream-50 rounded-2xl border border-line p-4 space-y-3"
                  >
                    <div className="aspect-square bg-cream-200 rounded-xl w-full" />
                    <div className="h-4 bg-cream-200 rounded w-3/4" />
                    <div className="h-3 bg-cream-200 rounded w-1/2" />
                    <div className="h-10 bg-cream-200 rounded-xl w-full mt-3" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={onQuickView}
                    onAddToCart={onAddToCart}
                    isInCart={cartProductIds.has(product.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-14 px-6 bg-cream-100 rounded-2xl border border-line max-w-md mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-white border border-line flex items-center justify-center text-forest-800 mx-auto mb-3">
                  <PackageCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-charcoal-900">
                  No Matching Products Found
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-700 mt-1">
                  Try clearing your search or choosing another category or brand.
                </p>
                {isFiltered && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear Filters</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 flex justify-end animate-fade-soft"
          onClick={() => setMobileFiltersOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className="w-full max-w-xs bg-white h-full p-5 overflow-y-auto shadow-soft-lg border-l border-line animate-slide-right-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-line">
              <h3 className="text-base font-bold text-charcoal-900">Filter Catalogue</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-xl text-charcoal-700 hover:bg-cream-100"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterSidebarContent(() => setMobileFiltersOpen(false))}
          </div>
        </div>
      )}
    </section>
  );
};
