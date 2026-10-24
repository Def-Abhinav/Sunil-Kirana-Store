import React, { useState, useEffect } from "react";
import { X, MessageCircle, Package, Check, Plus, Store } from "lucide-react";
import { Product } from "../../types";
import { getProductEnquiryUrl, STORE_CONFIG } from "../../config/storeConfig";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

interface ProductQuickViewModalProps {
  product: Product | null;
  initialVariant?: string;
  isOpen: boolean;
  onClose: () => void;
  onAddToList: (product: Product, selectedVariant: string) => void;
  isInList: boolean;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  initialVariant,
  isOpen,
  onClose,
  onAddToList,
  isInList,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [addedAnimation, setAddedAnimation] = useState(false);

  useEffect(() => {
    if (product) {
      if (initialVariant) {
        setSelectedVariant(initialVariant);
      } else if (product.variants && product.variants.length > 0) {
        setSelectedVariant(product.variants[0]);
      } else {
        setSelectedVariant(product.packSize);
      }
    }
  }, [product, initialVariant]);

  if (!isOpen || !product) return null;

  const handleAddToList = () => {
    onAddToList(product, selectedVariant);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  const whatsappUrl = getProductEnquiryUrl(product.name, selectedVariant);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-forest-800/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/95 hover:bg-cream-100 text-charcoal-800 transition-colors shadow-sm border border-forest-800/10 focus:outline-none focus:ring-2 focus:ring-forest-600"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image */}
          <div className="relative aspect-square md:aspect-auto bg-cream-50 flex items-center justify-center p-4 overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover rounded-2xl shadow-xs"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.brand && (
                <span className="px-2.5 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-forest-900 text-cream-100 shadow-xs border border-forest-700/50">
                  {product.brand}
                </span>
              )}
              {product.featured && (
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-mango-400 text-forest-950 shadow-xs border border-mango-500/30">
                  Popular Essential
                </span>
              )}
            </div>

            <div className="absolute bottom-4 left-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-white/95 text-forest-800 border border-forest-800/20 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-fresh"></span>
                In Stock at {STORE_CONFIG.shortName}
              </span>
            </div>
          </div>

          {/* Right: Product Details & WhatsApp CTA */}
          <div className="p-6 md:p-8 flex flex-col justify-between">
            <div>
              {product.subcategory && (
                <span className="text-xs font-bold text-forest-700 uppercase tracking-wider block mb-1">
                  {product.subcategory}
                </span>
              )}
              <h2 className="text-xl sm:text-2xl font-black text-forest-950 leading-tight">
                {product.name}
              </h2>

              <p className="text-sm text-charcoal-700 mt-3 leading-relaxed font-normal">
                {product.shortDescription}
              </p>

              {/* Pack Size / Variant Options */}
              <div className="mt-5 pt-4 border-t border-forest-800/10">
                <label className="block text-xs font-bold text-charcoal-900 mb-2 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-forest-700" />
                  <span>Select Pack Size or Variant:</span>
                </label>

                {product.variants && product.variants.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                          selectedVariant === v
                            ? "bg-forest-800 text-white border-forest-800 shadow-sm"
                            : "bg-cream-50 hover:bg-cream-100 text-charcoal-800 border-forest-800/15"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm font-bold text-forest-900 bg-forest-50 px-3 py-1.5 rounded-xl border border-forest-800/15 inline-block">
                    Standard Size: {product.packSize}
                  </span>
                )}
              </div>

              {/* Message Preview Box */}
              <div className="mt-5 p-3.5 rounded-2xl bg-cream-50 border border-forest-800/15 text-xs text-charcoal-800">
                <span className="font-bold text-forest-900 block mb-0.5">Pre-filled WhatsApp Message:</span>
                <p className="italic text-[11px] text-charcoal-700">
                  "Hello {STORE_CONFIG.name}, I would like to enquire about {product.name} ({selectedVariant}). Please share availability and details."
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-forest-800/10 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm shadow-soft transition-all border border-forest-700"
              >
                <div className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </div>
                <span>Enquire on WhatsApp Now</span>
              </a>

              <button
                type="button"
                onClick={handleAddToList}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-forest-800/20 hover:border-forest-600 bg-white hover:bg-cream-50 text-charcoal-900 font-bold text-xs transition-colors"
              >
                {addedAnimation ? (
                  <>
                    <Check className="w-4 h-4 text-fresh" />
                    <span className="text-forest-900">Added to Grocery Enquiry List!</span>
                  </>
                ) : isInList ? (
                  <>
                    <Check className="w-4 h-4 text-fresh" />
                    <span>In Your Grocery List (+1)</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-forest-700" />
                    <span>Add to Grocery Enquiry List (Parchi)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
