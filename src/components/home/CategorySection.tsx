import React from "react";
import { 
  Wheat, 
  CircleDot, 
  Flame, 
  Sparkles, 
  Cookie, 
  Coffee, 
  Utensils, 
  CupSoda, 
  Milk, 
  Soup, 
  HeartPulse, 
  SprayCan, 
  Home, 
  Sparkle, 
  Baby,
  ArrowRight
} from "lucide-react";
import { CATEGORIES_DATA } from "../../data/categoriesData";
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
  loading = false,
}) => {
  const displayCategories = categories && categories.length > 0 ? categories : CATEGORIES_DATA;
  // Map icon name to Lucide icon component
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Wheat": return <Wheat className="w-4 h-4" />;
      case "CircleDot": return <CircleDot className="w-4 h-4" />;
      case "Flame": return <Flame className="w-4 h-4" />;
      case "Sparkles": return <Sparkles className="w-4 h-4" />;
      case "Cookie": return <Cookie className="w-4 h-4" />;
      case "Coffee": return <Coffee className="w-4 h-4" />;
      case "Utensils": return <Utensils className="w-4 h-4" />;
      case "CupSoda": return <CupSoda className="w-4 h-4" />;
      case "Milk": return <Milk className="w-4 h-4" />;
      case "Soup": return <Soup className="w-4 h-4" />;
      case "HeartPulse": return <HeartPulse className="w-4 h-4" />;
      case "SprayCan": return <SprayCan className="w-4 h-4" />;
      case "Home": return <Home className="w-4 h-4" />;
      case "Sparkle": return <Sparkle className="w-4 h-4" />;
      case "Baby": return <Baby className="w-4 h-4" />;
      default: return <Wheat className="w-4 h-4" />;
    }
  };

  const handleCategoryClick = (slug: string) => {
    onSelectCategory(slug);
    const productElement = document.getElementById("products");
    if (productElement) {
      productElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="categories" className="py-16 md:py-24 bg-cream-100 border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div className="max-w-2xl">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-forest-800 bg-white px-3.5 py-1.5 rounded-full border border-forest-800/20 shadow-xs inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-fresh"></span>
              <span>{displayCategories.length} Department Aisles</span>
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-forest-950 mt-3 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm sm:text-base text-charcoal-800/80 mt-2">
              Explore everyday groceries, grains, spices, personal care, and household staples. Tap any category to view items.
            </p>
          </div>

          <div className="mt-4 md:mt-0">
            <button
              onClick={() => handleCategoryClick("all")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-forest-50 border border-forest-800/20 text-xs sm:text-sm font-bold text-forest-900 transition-all shadow-nav-btn group"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 text-forest-700 transform group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {displayCategories.map((cat: Category) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`group relative text-left rounded-2xl overflow-hidden p-3.5 sm:p-4 transition-all duration-300 flex flex-col justify-between border ${
                  isSelected
                    ? "bg-forest-900 text-white border-forest-900 shadow-soft-lg scale-[1.02]"
                    : "bg-white hover:bg-cream-50 text-charcoal-900 border-forest-800/15 hover:border-forest-600 shadow-soft-sm hover:shadow-card-hover hover:-translate-y-1"
                }`}
              >
                {/* Image Container */}
                <div className="relative w-full h-28 sm:h-32 rounded-xl overflow-hidden mb-3 bg-cream-200">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className={`absolute inset-0 transition-opacity duration-300 ${
                    isSelected ? "bg-forest-950/20" : "bg-black/10 group-hover:bg-black/0"
                  }`} />
                  
                  {/* Floating Icon badge with Harvest accents */}
                  <div className={`absolute top-2 right-2 p-1.5 rounded-lg backdrop-blur-md shadow-xs ${
                    isSelected ? "bg-mango-400 text-forest-950 font-bold" : "bg-white/95 text-forest-800 border border-forest-800/10"
                  }`}>
                    {getCategoryIcon(cat.iconName)}
                  </div>
                </div>

                {/* Title & metadata */}
                <div>
                  <h3 className={`text-xs sm:text-sm font-bold leading-snug line-clamp-2 ${
                    isSelected ? "text-cream-100" : "text-forest-950 group-hover:text-forest-700"
                  }`}>
                    {cat.name}
                  </h3>
                  <p className={`text-[11px] mt-1 line-clamp-1 ${
                    isSelected ? "text-cream-300" : "text-charcoal-700 font-normal"
                  }`}>
                    {cat.description}
                  </p>
                </div>

                {/* Bottom link bar */}
                <div className={`mt-3 pt-2 border-t text-[11px] font-bold flex items-center justify-between ${
                  isSelected ? "border-forest-700 text-mango-300" : "border-forest-800/10 text-fresh group-hover:text-forest-900"
                }`}>
                  <span>Browse Items</span>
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
