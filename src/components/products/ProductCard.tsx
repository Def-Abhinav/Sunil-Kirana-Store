import React, { useState } from "react";
import { MessageCircle, Plus, Check, Eye } from "lucide-react";
import { Product } from "../../types";
import { getProductEnquiryUrl } from "../../config/storeConfig";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product, selectedVariant: string) => void;
  onAddToList: (product: Product, selectedVariant: string) => void;
  isInList: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onAddToList,
  isInList,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants && product.variants.length > 0 ? product.variants[0] : product.packSize
  );
  const [justAdded, setJustAdded] = useState(false);

  const handleAddToList = () => {
    onAddToList(product, selectedVariant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const whatsappUrl = getProductEnquiryUrl(product.name, selectedVariant);

  return (
    <div className="group bg-white rounded-2xl border border-forest-800/10 hover:border-forest-800/30 hover:shadow-soft transition-all duration-150 flex flex-col justify-between overflow-hidden">
      {/* Clean Product Media */}
      <div className="relative aspect-square w-full overflow-hidden bg-cream-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
        />

        {/* Quick View Button */}
        <button
          type="button"
          onClick={() => onQuickView(product, selectedVariant)}
          className="absolute top-3 right-3 p-2 rounded-xl bg-white/95 hover:bg-white text-forest-900 opacity-95 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shadow-soft-sm border border-forest-800/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
          title="Quick preview"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Popular Highlight */}
          {(product.brand || product.featured) && (
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-fresh truncate">
                {product.brand || product.subcategory || "Store Item"}
              </span>
              {product.featured && (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-mango-100 text-mango-800 shrink-0">
                  Popular
                </span>
              )}
            </div>
          )}

          {/* Product Title */}
          <h3
            onClick={() => onQuickView(product, selectedVariant)}
            className="text-sm sm:text-base font-semibold text-forest-950 hover:text-forest-800 transition-colors cursor-pointer line-clamp-2 leading-snug"
          >
            {product.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-charcoal-700 mt-1 line-clamp-2 leading-relaxed font-normal">
            {product.shortDescription}
          </p>

          {/* Pack Size / Variants */}
          <div className="mt-3 pt-3 border-t border-forest-800/10">
            <div className="flex items-center justify-between text-xs text-charcoal-700 mb-1.5">
              <span className="font-medium">Pack Size</span>
              <span className="font-semibold text-forest-900">{selectedVariant}</span>
            </div>

            {product.variants && product.variants.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-lg transition-colors ${
                      selectedVariant === v
                        ? "bg-forest-800 text-white"
                        : "bg-cream-50 hover:bg-cream-100 text-charcoal-800 border border-forest-800/15"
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

        {/* Actions */}
        <div className="mt-4 pt-3 border-t border-forest-800/10 space-y-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-10 inline-flex items-center justify-center gap-2 px-3 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white text-xs sm:text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-1"
            aria-label={`Enquire on WhatsApp about ${product.name} ${selectedVariant}`}
          >
            <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
              <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
            </span>
            <span>Enquire on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleAddToList}
            className={`w-full h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
              justAdded
                ? "bg-fresh-light border-fresh/40 text-forest-900 font-semibold"
                : isInList
                  ? "bg-cream-100 border-forest-800/20 text-charcoal-900 hover:bg-cream-200"
                  : "bg-cream-50 border-forest-800/10 hover:border-forest-800/30 text-charcoal-900 hover:bg-cream-100"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-fresh" />
                <span>Added to List</span>
              </>
            ) : isInList ? (
              <>
                <Check className="w-3.5 h-3.5 text-fresh" />
                <span>In Enquiry List (+1)</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-forest-800" />
                <span>Add to Enquiry List</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
