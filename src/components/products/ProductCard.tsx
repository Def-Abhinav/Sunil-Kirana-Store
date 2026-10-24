import React, { useState } from "react";
import { MessageCircle, Plus, Check, Eye, Package } from "lucide-react";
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
  // Manage selected variant/pack size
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
    <div className="group relative bg-white rounded-2xl border border-forest-800/15 hover:border-forest-600 shadow-soft-sm hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Top Media Area */}
      <div className="relative aspect-square w-full overflow-hidden bg-cream-50 flex items-center justify-center p-3">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-500 shadow-xs"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
        />

        {/* Brand / Category Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
          {product.brand && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-forest-900 text-cream-100 shadow-xs border border-forest-700/50">
              {product.brand}
            </span>
          )}
          {product.featured && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-mango-400 text-forest-950 shadow-xs border border-mango-500/30">
              Popular Essential
            </span>
          )}
        </div>

        {/* Quick View Button */}
        <button
          onClick={() => onQuickView(product, selectedVariant)}
          className="absolute top-3 right-3 p-2 rounded-xl bg-white/95 hover:bg-white text-forest-900 hover:text-fresh opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all shadow-sm border border-forest-800/10 focus:outline-none focus:ring-2 focus:ring-forest-600"
          title="Quick preview"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* In-Stock Indicator */}
        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-white/95 text-forest-800 border border-forest-800/20 backdrop-blur-sm shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-fresh"></span>
            Available
          </span>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Subcategory */}
          {product.subcategory && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-forest-700 block mb-1">
              {product.subcategory}
            </span>
          )}

          {/* Product Title */}
          <h3 
            onClick={() => onQuickView(product, selectedVariant)}
            className="text-sm sm:text-base font-bold text-charcoal-900 group-hover:text-forest-800 transition-colors cursor-pointer line-clamp-2 leading-snug"
          >
            {product.name}
          </h3>

          {/* Description snippet */}
          <p className="text-xs text-charcoal-700 mt-1 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Pack Size / Variant Selector */}
          <div className="mt-3.5 pt-3 border-t border-forest-800/10">
            <div className="flex items-center justify-between text-xs text-charcoal-800 mb-1.5">
              <span className="font-semibold flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-forest-700" />
                <span>Pack Size:</span>
              </span>
              <span className="font-bold text-forest-900 bg-cream-100 px-2 py-0.5 rounded-md border border-forest-800/10">
                {selectedVariant}
              </span>
            </div>

            {/* If product has multiple variants, render interactive pills */}
            {product.variants && product.variants.length > 1 ? (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      selectedVariant === v
                        ? "bg-forest-800 text-white shadow-xs"
                        : "bg-cream-50 hover:bg-cream-100 text-charcoal-800 border border-forest-800/15"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs font-semibold text-forest-800 bg-forest-50/70 px-2.5 py-1 rounded-lg inline-block border border-forest-800/10">
                Standard: {product.packSize}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons: WhatsApp Enquiry & Add to Enquiry List */}
        <div className="mt-4 pt-3 border-t border-forest-800/10 space-y-2">
          {/* Primary WhatsApp Enquiry Button */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white text-xs sm:text-sm font-bold transition-all shadow-soft border border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-1"
            aria-label={`Enquire on WhatsApp about ${product.name} ${selectedVariant}`}
          >
            <div className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
              <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
            </div>
            <span>Enquire on WhatsApp</span>
          </a>

          {/* Secondary "Add to Grocery List (Parchi)" Button */}
          <button
            type="button"
            onClick={handleAddToList}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              justAdded
                ? "bg-fresh-light border-fresh text-forest-900"
                : isInList
                ? "bg-cream-100 border-forest-800/20 text-charcoal-900 hover:bg-cream-200"
                : "bg-white border-forest-800/15 hover:border-forest-600 text-charcoal-900 hover:bg-cream-50"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-fresh" />
                <span className="font-bold text-forest-900">Added to List!</span>
              </>
            ) : isInList ? (
              <>
                <Check className="w-3.5 h-3.5 text-fresh" />
                <span>In Grocery List (+1)</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-forest-700" />
                <span>Add to Enquiry List</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
