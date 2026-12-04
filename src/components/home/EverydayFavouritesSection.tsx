import React, { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { Product } from "../../types";
import { ProductCard } from "../products/ProductCard";

interface EverydayFavouritesSectionProps {
  products: Product[];
  loading?: boolean;
  onQuickView: (product: Product, selectedVariant: string) => void;
  onAddToCart: (product: Product, selectedVariant: string) => void;
  cartProductIds: Set<string>;
}

export const EverydayFavouritesSection: React.FC<EverydayFavouritesSectionProps> = ({
  products,
  loading = false,
  onQuickView,
  onAddToCart,
  cartProductIds,
}) => {
  const featuredProducts = useMemo(() => {
    const marked = products.filter((p) => p.featured);
    if (marked.length > 0) return marked.slice(0, 4);
    return products.slice(0, 4);
  }, [products]);

  if (!loading && featuredProducts.length === 0) {
    return null;
  }

  return (
    <section
      id="favourites"
      aria-label="Everyday Favourites"
      className="py-12 md:py-16 bg-white border-b border-line"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
              Featured Store Picks
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1.5 tracking-tight">
              Everyday Favourites
            </h2>
            <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
              Essential pantry staples highlighted in our store catalogue for quick enquiry.
            </p>
          </div>

          <a
            href="#products"
            className="self-start sm:self-auto inline-flex items-center gap-2 text-sm font-semibold text-forest-800 hover:text-forest-700 group"
          >
            <span>See full catalogue</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-cream-50 rounded-2xl border border-line p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-square bg-cream-200 rounded-xl w-full" />
                <div className="h-4 bg-cream-200 rounded w-3/4" />
                <div className="h-3 bg-cream-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isInCart={cartProductIds.has(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
