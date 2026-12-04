import React, { useState } from "react";
import { MessageCircle, Plus, Check, Eye, ShoppingCart } from "lucide-react";
import { Product } from "../../types";
import { getProductEnquiryUrl } from "../../config/storeConfig";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product, selectedVariant: string) => void;
  onAddToCart: (product: Product, selectedVariant: string) => void;
  isInCart: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onAddToCart,
  isInCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants && product.variants.length > 0 ? product.variants[0] : product.packSize
  );
  const [justAdded, setJustAdded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleAddToCart = () => {
    onAddToCart(product, selectedVariant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const whatsappUrl = getProductEnquiryUrl(product.name, selectedVariant);

  return (
    <article className="group bg-white rounded-2xl border border-line hover:border-forest-700/40 shadow-soft-sm hover:shadow-card-hover transition-all duration-150 flex flex-col justify-between overflow-hidden">
      {/* Product Photography */}
      <div className="relative aspect-square w-full overflow-hidden bg-cream-50">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-cream-100 animate-pulse" aria-hidden="true" />
        )}
        <img
          src={product.image}
          alt={product.name}
          onClick={() => onQuickView(product, selectedVariant)}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            setImageLoaded(true);
          }}
          className={`w-full h-full object-cover cursor-pointer group-hover:scale-105 transition-transform duration-300 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
          loading="lazy"
        />

        {/* Quick View Button */}
        <button
          type="button"
          onClick={() => onQuickView(product, selectedVariant)}
          className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/95 hover:bg-white text-charcoal-900 hover:text-forest-800 opacity-95 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shadow-soft-sm border border-line flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
          title="Quick view"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {(product.brand || product.featured) && (
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-700 truncate">
                {product.brand || product.subcategory || "Store Item"}
              </span>
              {product.featured && (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-mango-100 text-mango-800 shrink-0">
                  Featured
                </span>
              )}
            </div>
          )}

          <h3 className="text-sm sm:text-base font-semibold text-charcoal-900 leading-snug line-clamp-2">
            <button
              type="button"
              onClick={() => onQuickView(product, selectedVariant)}
              className="text-left hover:text-forest-800 transition-colors focus:outline-none focus-visible:underline"
            >
              {product.name}
            </button>
          </h3>

          {product.shortDescription && (
            <p className="text-xs text-charcoal-700 mt-1 line-clamp-2 leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Pack Size / Variants */}
          <div className="mt-3 pt-3 border-t border-line">
            <div className="flex items-center justify-between text-xs text-charcoal-700 mb-1.5">
              <span>Pack Size</span>
              <span className="font-semibold text-charcoal-900">{selectedVariant}</span>
            </div>

            {product.variants && product.variants.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-colors ${
                      selectedVariant === v
                        ? "bg-forest-800 text-white"
                        : "bg-cream-100 hover:bg-cream-200 text-charcoal-900 border border-line"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-xs font-medium text-charcoal-700">
                Standard: {product.packSize}
              </span>
            )}
          </div>
        </div>

        {/* Zero-Price Actions */}
        <div className="mt-4 pt-3 border-t border-line space-y-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-10 inline-flex items-center justify-center gap-2 px-3 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white text-xs sm:text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-1"
            aria-label={`Enquire on WhatsApp about ${product.name} ${selectedVariant}`}
          >
            <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
              <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
            </span>
            <span>Enquire on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleAddToCart}
            className={`w-full h-10 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-semibold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
              justAdded
                ? "bg-forest-50 border-forest-500/40 text-forest-800"
                : isInCart
                  ? "bg-cream-100 border-forest-700/30 text-charcoal-900 hover:bg-cream-200"
                  : "bg-cream-50 border-line hover:border-forest-700/35 text-charcoal-900 hover:bg-cream-100"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-forest-700" />
                <span>Added to Cart</span>
              </>
            ) : isInCart ? (
              <>
                <ShoppingCart className="w-3.5 h-3.5 text-forest-700" />
                <span>In Cart (+1)</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-forest-800" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
