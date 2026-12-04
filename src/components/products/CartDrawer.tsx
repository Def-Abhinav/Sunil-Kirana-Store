import React, { useEffect, useRef } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";
import { CartItem } from "../../types";
import { getMultiItemEnquiryUrl, STORE_CONFIG } from "../../config/storeConfig";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, packSize: string, delta: number) => void;
  onRemoveItem: (productId: string, packSize: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalItemCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const whatsappUrl = getMultiItemEnquiryUrl(
    items.map((it) => ({
      name: it.productName,
      packSize: it.packSize,
      quantity: it.quantity,
    }))
  );

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/55 backdrop-blur-sm flex justify-end animate-fade-soft"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-soft-lg flex flex-col justify-between border-l border-line animate-slide-right-soft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-line flex items-center justify-between bg-cream-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shrink-0 shadow-nav-btn">
              <ShoppingCart className="w-5 h-5 text-mango-400" />
            </div>
            <div>
              <h2 id="cart-drawer-title" className="text-base sm:text-lg font-bold text-charcoal-900">
                Your Shopping Cart
              </h2>
              <p className="text-xs text-charcoal-700 font-medium">
                {totalItemCount} {totalItemCount === 1 ? "item" : "items"} selected
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-charcoal-700 hover:bg-cream-200 hover:text-charcoal-900 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            aria-label="Close shopping cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {items.length > 0 ? (
            <>
              <div className="text-xs text-charcoal-800 bg-forest-50 p-3.5 rounded-xl border border-forest-200/70">
                <span className="font-semibold text-forest-800 block mb-0.5">
                  WhatsApp Grocery Order
                </span>
                Review your cart items below and place your order directly with {STORE_CONFIG.shortName} on WhatsApp to confirm live availability.
              </div>

              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.packSize}`}
                  className="p-3 rounded-xl border border-line bg-white shadow-soft-sm flex items-center justify-between gap-3"
                >
                  <img
                    src={item.image}
                    alt={item.productName}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="w-14 h-14 rounded-lg object-cover bg-cream-100 shrink-0 border border-line"
                  />

                  <div className="flex-1 min-w-0">
                    {item.brand && (
                      <span className="text-[10px] uppercase font-semibold text-forest-700 tracking-wider block truncate">
                        {item.brand}
                      </span>
                    )}
                    <h3 className="text-xs sm:text-sm font-semibold text-charcoal-900 truncate">
                      {item.productName}
                    </h3>
                    <span className="text-[11px] font-medium text-charcoal-700 bg-cream-100 px-2 py-0.5 rounded inline-block mt-1 border border-line">
                      Pack: {item.packSize}
                    </span>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.packSize)}
                      className="p-1.5 rounded-lg text-charcoal-700 hover:text-tomato-600 hover:bg-tomato-50 transition-colors"
                      title="Remove from cart"
                      aria-label={`Remove ${item.productName} (${item.packSize}) from cart`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1 bg-cream-100 rounded-lg p-0.5 border border-line">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.packSize, -1)}
                        className="w-7 h-7 flex items-center justify-center rounded bg-white text-charcoal-900 hover:bg-cream-200 transition-colors"
                        aria-label={`Decrease quantity of ${item.productName}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-charcoal-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.packSize, 1)}
                        className="w-7 h-7 flex items-center justify-center rounded bg-white text-charcoal-900 hover:bg-cream-200 transition-colors"
                        aria-label={`Increase quantity of ${item.productName}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-semibold text-forest-800 hover:underline inline-flex items-center gap-1"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-tomato-600 hover:underline"
                >
                  Clear Cart
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-2xl bg-cream-100 flex items-center justify-center text-forest-800 mx-auto mb-4 border border-line shadow-nav-btn">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-charcoal-900">
                Your cart is empty
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-700 mt-1.5 max-w-xs mx-auto leading-relaxed">
                Add everyday groceries and household essentials to your cart to place an order on WhatsApp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 h-10 px-5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-4 h-4 text-mango-400" />
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-line bg-cream-100 space-y-2.5">
            <div className="text-xs text-charcoal-700 flex items-center justify-between font-medium">
              <span>{items.length} unique products • Total items</span>
              <span className="font-bold text-charcoal-900">{totalItemCount} items</span>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-semibold text-sm transition-colors shadow-soft-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            >
              <span className="w-5 h-5 rounded-full bg-wa flex items-center justify-center shrink-0">
                <MessageCircle className="w-3 h-3 fill-white text-white" />
              </span>
              <span>Place Order via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-10 inline-flex items-center justify-center rounded-xl border border-line bg-white hover:bg-cream-50 text-charcoal-900 text-xs font-semibold transition-colors"
            >
              Continue Shopping
            </button>

            <p className="text-[11px] text-center text-charcoal-700 leading-tight">
              {STORE_CONFIG.name} will confirm availability and rates directly with you on WhatsApp.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
