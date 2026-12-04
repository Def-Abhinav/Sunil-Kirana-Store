import React, { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { Category, Product } from "../../types";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

interface CuratedCollectionsSectionProps {
  categories: Category[];
  products: Product[];
  onSelectCategory: (categorySlug: string) => void;
}

interface CollectionSpec {
  id: string;
  title: string;
  subtitle: string;
  categorySlugs: string[];
}

const COLLECTION_GROUPS: CollectionSpec[] = [
  {
    id: "kitchen-staples",
    title: "Daily Pantry Staples",
    subtitle: "Chakki atta, basmati & everyday rice, unpolished dals, and pulses.",
    categorySlugs: ["rice-atta-grains", "dal-pulses", "salt-sugar-sweeteners"],
  },
  {
    id: "cooking-flavours",
    title: "Cooking Oils & Masalas",
    subtitle: "Pure desi ghee, mustard & refined oils, whole spices, and blends.",
    categorySlugs: ["cooking-oil-ghee", "spices-masalas"],
  },
  {
    id: "tea-snacks",
    title: "Tea, Bakery & Snacks",
    subtitle: "Assam chai, instant coffee, biscuits, rusks, and namkeen favourites.",
    categorySlugs: ["tea-coffee-beverages", "biscuits-bakery", "snacks-namkeen", "dairy-breakfast"],
  },
  {
    id: "home-care",
    title: "Home & Personal Care",
    subtitle: "Bath soaps, oral care, detergents, surface cleaners, and pooja essentials.",
    categorySlugs: ["personal-care", "home-cleaning", "household-essentials", "pooja-festive-essentials", "baby-care"],
  },
];

export const CuratedCollectionsSection: React.FC<CuratedCollectionsSectionProps> = ({
  categories,
  products,
  onSelectCategory,
}) => {
  const collections = useMemo(() => {
    if (categories.length === 0) return [];

    return COLLECTION_GROUPS.map((group) => {
      const matchedCats = categories.filter((c) => group.categorySlugs.includes(c.slug));
      if (matchedCats.length === 0) return null;

      const matchedSlugSet = new Set(matchedCats.map((c) => c.slug));
      const itemCount = products.filter((p) => matchedSlugSet.has(p.category)).length;
      const primaryCategory = matchedCats[0];

      return {
        ...group,
        primarySlug: primaryCategory.slug,
        image: primaryCategory.image,
        departmentCount: matchedCats.length,
        itemCount,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [categories, products]);

  if (collections.length === 0) {
    return null;
  }

  const handleCollectionClick = (slug: string) => {
    onSelectCategory(slug);
    const el = document.getElementById("products");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="collections"
      aria-label="Curated Grocery Collections"
      className="py-12 md:py-16 bg-cream-100 border-b border-line"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
            Organised By Household Need
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1.5 tracking-tight">
            Curated Grocery Collections
          </h2>
          <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
            Jump straight into grouped store departments from our live catalogue.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {collections.map((col) => (
            <button
              type="button"
              key={col.id}
              onClick={() => handleCollectionClick(col.primarySlug)}
              className="group text-left bg-white rounded-2xl border border-line hover:border-forest-700/40 overflow-hidden shadow-soft-sm hover:shadow-card-hover transition-all duration-150 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-cream-50">
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-700">
                    {col.departmentCount} {col.departmentCount === 1 ? "Aisle" : "Aisles"} • {col.itemCount} {col.itemCount === 1 ? "Item" : "Items"}
                  </p>
                  <h3 className="text-base font-semibold text-charcoal-900 mt-1 leading-snug">
                    {col.title}
                  </h3>
                  <p className="text-xs text-charcoal-700 mt-1.5 leading-relaxed line-clamp-2">
                    {col.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-line flex items-center justify-between text-xs font-semibold text-forest-800">
                <span>Explore collection</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
