import React, { useState, useMemo } from "react";
import { Search, X, RotateCcw, Filter, ArrowUpDown, PackageCheck } from "lucide-react";
import { Category, Product } from "../../types";
import { CATEGORIES_DATA } from "../../data/categoriesData";
import { ProductCard } from "./ProductCard";

interface ProductCatalogueProps {
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (categorySlug: string) => void;
  onQuickView: (product: Product, selectedVariant: string) => void;
  onAddToList: (product: Product, selectedVariant: string) => void;
  enquiryListIds: Set<string>;
  categories?: Category[];
  loading?: boolean;
  error?: string | null;
}

export const ProductCatalogue: React.FC<ProductCatalogueProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  onQuickView,
  onAddToList,
  enquiryListIds,
  categories,
  loading = false,
  error = null,
}) => {
  const effectiveCategories = categories && categories.length > 0 ? categories : CATEGORIES_DATA;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "name-asc" | "name-desc">("featured");

  // Extract unique brands for brand filter
  const availableBrands = useMemo(() => {
    const brandsSet = new Set<string>();
    products.forEach((p) => {
      if (p.brand) brandsSet.add(p.brand);
    });
    return Array.from(brandsSet).sort();
  }, [products]);

  // Filtering and sorting logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        if (selectedCategory !== "all" && p.category !== selectedCategory) {
          return false;
        }

        // Brand filter
        if (selectedBrand !== "all" && p.brand !== selectedBrand) {
          return false;
        }

        // Search Query filter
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
        if (sortBy === "name-asc") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "name-desc") {
          return b.name.localeCompare(a.name);
        }
        // Default: featured first
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [products, selectedCategory, selectedBrand, searchQuery, sortBy]);

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedBrand("all");
    onSelectCategory("all");
    setSortBy("featured");
  };

  const isFiltered = selectedCategory !== "all" || selectedBrand !== "all" || searchQuery !== "" || sortBy !== "featured";

  return (
    <section id="products" className="py-16 md:py-24 bg-cream-50/70 border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-forest-800 bg-white px-3.5 py-1.5 rounded-full border border-forest-800/20 shadow-xs inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-fresh"></span>
            <span>Complete Store Inventory</span>
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-forest-950 mt-3 tracking-tight">
            Browse All Products
          </h2>
          <p className="text-sm sm:text-base text-charcoal-800/80 mt-2">
            Search grocery essentials, filter by department or brand, and enquire directly on WhatsApp for stock availability and pack sizes.
          </p>
        </div>

        {/* Filter & Search Bar Toolbar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-soft-sm border border-forest-800/15 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-700" />
              <input
                type="text"
                placeholder="Search atta, rice, oil, spices, biscuits, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm placeholder:text-charcoal-700/50 text-charcoal-900 bg-cream-50/60 font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-charcoal-700 hover:text-charcoal-950"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Brand Filter */}
            <div className="md:col-span-3">
              <div className="relative">
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/60 appearance-none font-semibold"
                >
                  <option value="all">All Brands ({products.length})</option>
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-forest-700">
                  <Filter className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Sort Dropdown */}
            <div className="md:col-span-3">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/60 appearance-none font-semibold"
                >
                  <option value="featured">Sort: Featured Items First</option>
                  <option value="name-asc">Sort: Name (A to Z)</option>
                  <option value="name-desc">Sort: Name (Z to A)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-forest-700">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Reset Filters Action */}
            <div className="md:col-span-1 flex justify-end">
              {isFiltered ? (
                <button
                  onClick={resetAllFilters}
                  className="w-full md:w-auto p-2.5 rounded-xl bg-cream-200 hover:bg-forest-100 text-forest-900 border border-forest-800/20 flex items-center justify-center gap-1.5 text-xs font-bold transition-colors"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="md:hidden">Reset</span>
                </button>
              ) : (
                <div className="hidden md:block w-9"></div>
              )}
            </div>
          </div>

          {/* Category Chips Scroll Row */}
          <div className="pt-2 border-t border-forest-800/10 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => onSelectCategory("all")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === "all"
                  ? "bg-forest-800 text-white shadow-xs"
                  : "bg-cream-100 hover:bg-cream-200 text-charcoal-900 border border-forest-800/15"
              }`}
            >
              All Categories ({products.length})
            </button>

            {effectiveCategories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.slug)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-forest-800 text-white shadow-xs"
                      : "bg-cream-100 hover:bg-cream-200 text-charcoal-900 border border-forest-800/15"
                  }`}
                >
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Database Error State Banner */}
        {error && (
          <div className="mb-6 bg-tomato-50 border border-tomato-200 rounded-3xl p-6 text-charcoal-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <strong className="block text-tomato-600 font-bold text-sm sm:text-base">
                Database Catalogue Connection Required
              </strong>
              <p className="text-xs text-charcoal-700 leading-relaxed max-w-2xl">
                {error}
              </p>
            </div>
            <a
              href="/admin/login"
              className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold whitespace-nowrap shadow-soft"
            >
              Open Admin Setup
            </a>
          </div>
        )}

        {/* Results Counter & Active Filter Tags */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 text-xs text-charcoal-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-forest-950">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
            </span>
            {selectedCategory !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-forest-900 border border-forest-800/20 font-bold shadow-xs">
                Category: {effectiveCategories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                <X className="w-3.5 h-3.5 cursor-pointer text-tomato-400" onClick={() => onSelectCategory("all")} />
              </span>
            )}
            {selectedBrand !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-forest-900 border border-forest-800/20 font-bold shadow-xs">
                Brand: {selectedBrand}
                <X className="w-3.5 h-3.5 cursor-pointer text-tomato-400" onClick={() => setSelectedBrand("all")} />
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-forest-900 border border-forest-800/20 font-bold shadow-xs">
                Keyword: "{searchQuery}"
                <X className="w-3.5 h-3.5 cursor-pointer text-tomato-400" onClick={() => setSearchQuery("")} />
              </span>
            )}
          </div>

          <div className="text-right text-[11px] text-charcoal-700 font-semibold">
            Tap "Enquire on WhatsApp" on any item to check live stock & pack sizes
          </div>
        </div>

        {/* Product Cards Grid or Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 animate-pulse">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-forest-800/10 p-4 space-y-3"
              >
                <div className="aspect-square bg-cream-200 rounded-xl w-full" />
                <div className="h-4 bg-cream-200 rounded-md w-3/4" />
                <div className="h-3 bg-cream-200 rounded-md w-1/2" />
                <div className="h-8 bg-cream-200 rounded-xl w-full mt-4" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onAddToList={onAddToList}
                isInList={enquiryListIds.has(product.id)}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-forest-800/15 shadow-soft-sm max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-cream-100 flex items-center justify-center text-forest-700 mx-auto mb-4 border border-forest-800/10">
              <PackageCheck className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-forest-950">No Matching Items Found</h3>
            <p className="text-xs sm:text-sm text-charcoal-700 mt-1 max-w-sm mx-auto">
              We couldn't find any products matching your current filters or search terms.
            </p>
            <div className="mt-5">
              <button
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold transition-colors shadow-soft"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
