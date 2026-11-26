import React from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORIES_DATA } from "../../data/categoriesData";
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
  categories,
}) => {
  const displayCategories = categories && categories.length > 0 ? categories : CATEGORIES_DATA;

  const handleCategoryClick = (slug: string) => {
    onSelectCategory(slug);
    const productElement = document.getElementById("products");
    if (productElement) {
      productElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="categories" className="py-12 md:py-16 bg-white border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fresh">
              {displayCategories.length} Store Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-forest-950 mt-1.5 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
              Explore daily groceries, grains, spices, personal care, and household staples.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCategoryClick("all")}
            className="self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-cream-50 hover:bg-forest-50 border border-forest-800/15 hover:border-forest-800/35 text-xs sm:text-sm font-semibold text-forest-900 transition-colors group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4 text-forest-700 transform group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-5">
          {displayCategories.map((cat: Category) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`group text-left rounded-2xl overflow-hidden p-3 sm:p-3.5 transition-all duration-150 flex flex-col justify-between border focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                  isSelected
                    ? "bg-forest-800 text-white border-forest-800 shadow-soft"
                    : "bg-cream-50/60 hover:bg-white text-charcoal-900 border-forest-800/10 hover:border-forest-800/30 hover:shadow-soft-sm"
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
                    className={`text-xs sm:text-sm font-semibold leading-snug line-clamp-2 ${
                      isSelected ? "text-white" : "text-forest-950"
                    }`}
                  >
                    {cat.name}
                  </h3>
                  <p
                    className={`text-[11px] mt-1 line-clamp-1 font-normal ${
                      isSelected ? "text-cream-200" : "text-charcoal-700"
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>

                <div
                  className={`mt-3 pt-2 border-t text-[11px] font-semibold flex items-center justify-between ${
                    isSelected
                      ? "border-forest-700 text-mango-300"
                      : "border-forest-800/10 text-forest-800"
                  }`}
                >
                  <span>Browse items</span>
                  <ArrowRight className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
