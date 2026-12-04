import React, { useState, useEffect, useRef } from "react";
import { X, MessageCircle, Package, Check, Plus, ShoppingCart } from "lucide-react";
import { Product } from "../../types";
import { getProductEnquiryUrl, STORE_CONFIG } from "../../config/storeConfig";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

interface ProductQuickViewModalProps {
  product: Product | null;
  initialVariant?: string;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, selectedVariant: string) => void;
  isInCart: boolean;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  initialVariant,
  isOpen,
  onClose,
  onAddToCart,
  isInCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [addedFeedback, setAddedFeedback] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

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

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const handleAddToCart = () => {
    onAddToCart(product, selectedVariant);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const whatsappUrl = getProductEnquiryUrl(product.name, selectedVariant);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-soft"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-product-title"
    >
      <div
        className="relative bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-soft-lg border border-line animate-scale-soft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-xl bg-white/95 hover:bg-cream-100 text-charcoal-900 transition-colors shadow-soft-sm border border-line flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
          aria-label="Close product preview"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image */}
          <div className="bg-cream-50 flex items-center justify-center p-5 border-b md:border-b-0 md:border-r border-line">
            <div className="aspect-square w-full rounded-xl overflow-hidden bg-white border border-line">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
              />
            </div>
          </div>

          {/* Right: Details & Actions */}
          <div className="p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {product.brand && (
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-700">
                    {product.brand}
                  </span>
                )}
                {product.subcategory && (
                  <span className="text-[11px] text-charcoal-700">
                    • {product.subcategory}
                  </span>
                )}
                {product.featured && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-mango-100 text-mango-800">
                    Featured
                  </span>
                )}
              </div>

              <h2
                id="quick-view-product-title"
                className="text-xl sm:text-2xl font-bold text-charcoal-900 leading-snug pr-6"
              >
                {product.name}
              </h2>

              <p className="text-sm text-charcoal-700 mt-2.5 leading-relaxed">
                {product.shortDescription || "Available for enquiry at Sunil Kirana Store."}
              </p>

              {/* Pack Size / Variant Selector */}
              <div className="mt-5 pt-4 border-t border-line">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-900 mb-2">
                  <Package className="w-3.5 h-3.5 text-forest-800" />
                  <span>Select Pack Size / Variant</span>
                </div>

                {product.variants && product.variants.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          selectedVariant === v
                            ? "bg-forest-800 text-white border-forest-800"
                            : "bg-cream-50 hover:bg-cream-100 text-charcoal-900 border-line"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-forest-800 bg-forest-50 px-3 py-1.5 rounded-lg border border-line inline-block">
                    Standard: {product.packSize}
                  </span>
                )}
              </div>

              {/* Pre-filled Message Preview */}
              <div className="mt-4 p-3 rounded-xl bg-cream-100 border border-line text-xs">
                <span className="font-semibold text-charcoal-900 block mb-0.5">
                  WhatsApp Enquiry Preview
                </span>
                <p className="text-[11px] text-charcoal-700 italic leading-relaxed">
                  “Hello {STORE_CONFIG.name}, I would like to enquire about {product.name} ({selectedVariant}). Please share availability and details.”
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-line space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span>Enquire on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl border border-line hover:border-forest-700/40 bg-white hover:bg-cream-50 text-charcoal-900 font-semibold text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-forest-700" />
                    <span className="text-forest-800">Added to Cart</span>
                  </>
                ) : isInCart ? (
                  <>
                    <ShoppingCart className="w-4 h-4 text-forest-700" />
                    <span>In Cart (+1)</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-forest-800" />
                    <span>Add to Cart</span>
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
