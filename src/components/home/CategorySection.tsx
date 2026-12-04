import React from "react";
import { ArrowRight } from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";
import { Category } from "../../types";

interface CategorySectionProps {
  selectedCategory: string;
  onSelectCategory: (categorySlug: string) => void;
  categories?: Category[];
  loading?: boolean;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  selectedCategory,
  onSelectCategory,
  categories = [],
  loading = false,
}) => {
  const handleCategoryClick = (slug: string) => {
    onSelectCategory(slug);
    const productElement = document.getElementById("products");
    if (productElement) {
      productElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="categories" className="py-12 md:py-16 bg-cream-100 border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
              {categories.length > 0 ? `${categories.length} Store Departments` : "Store Departments"}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1.5 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
              Browse grains, dals, oils, spices, personal care, and household staples. Tap any aisle to filter products.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCategoryClick("all")}
            className="self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white hover:bg-cream-50 border border-line hover:border-forest-700/40 text-xs sm:text-sm font-semibold text-charcoal-900 transition-colors group shrink-0 shadow-nav-btn focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4 text-forest-700 transform group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="flex md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-2 scrollbar-none">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="min-w-[175px] md:min-w-0 bg-white rounded-2xl border border-line p-3 space-y-3 animate-pulse"
              >
                <div className="aspect-[4/3] bg-cream-200 rounded-xl w-full" />
                <div className="h-4 bg-cream-200 rounded w-3/4" />
                <div className="h-3 bg-cream-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-sm text-charcoal-700">
            Categories will appear here once active aisles are published in the catalogue.
          </div>
        ) : (
          /* Horizontal swipe carousel on mobile, balanced grid on tablet/desktop */
          <div className="flex md:grid md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat: Category) => {
              const isSelected = selectedCategory === cat.slug;
              const itemCount = typeof cat.itemCount === "number" ? cat.itemCount : 0;

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`group snap-start shrink-0 w-[180px] sm:w-[210px] md:w-auto text-left rounded-2xl overflow-hidden p-3 sm:p-3.5 transition-all duration-150 flex flex-col justify-between border focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
                    isSelected
                      ? "bg-forest-800 text-white border-forest-800 shadow-soft"
                      : "bg-white hover:bg-cream-50 text-charcoal-900 border-line hover:border-forest-700/40 shadow-soft-sm hover:shadow-card-hover"
                  }`}
                >
                  <div className="aspect-[4/3] w-full rounded-xl overflow-hidden mb-3 bg-cream-100">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                    />
                  </div>

                  <div className="min-w-0">
                    <h3
                      className={`text-sm font-semibold leading-snug line-clamp-2 ${
                        isSelected ? "text-white" : "text-charcoal-900"
                      }`}
                    >
                      {cat.name}
                    </h3>
                    <p
                      className={`text-xs mt-1 line-clamp-1 font-normal ${
                        isSelected ? "text-cream-100/80" : "text-charcoal-700"
                      }`}
                    >
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div
                    className={`mt-3 pt-2 border-t text-xs font-semibold flex items-center justify-between ${
                      isSelected
                        ? "border-forest-700 text-mango-400"
                        : "border-line text-forest-800"
                    }`}
                  >
                    <span>Browse</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
