import React from "react";
import { X, Trash2, Plus, Minus, MessageCircle, ClipboardList, ShoppingBag } from "lucide-react";
import { EnquiryListItem } from "../../types";
import { getMultiItemEnquiryUrl, STORE_CONFIG } from "../../config/storeConfig";

interface EnquiryListDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: EnquiryListItem[];
  onUpdateQuantity: (productId: string, packSize: string, delta: number) => void;
  onRemoveItem: (productId: string, packSize: string) => void;
  onClearList: () => void;
}

export const EnquiryListDrawer: React.FC<EnquiryListDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearList,
}) => {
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
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-forest-800/20 animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-forest-800/10 flex items-center justify-between bg-cream-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-forest-800 text-cream-100 flex items-center justify-center shadow-xs">
              <ClipboardList className="w-5 h-5 text-mango-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-forest-950">
                Grocery Enquiry List
              </h2>
              <span className="text-xs text-charcoal-700 font-semibold">
                {totalItemCount} {totalItemCount === 1 ? "item" : "items"} selected (Parchi)
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-charcoal-800 hover:bg-cream-200 transition-colors"
            aria-label="Close enquiry list"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body: Items or Empty */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {items.length > 0 ? (
            <>
              <div className="text-xs text-charcoal-800 bg-fresh-light p-3.5 rounded-2xl border border-fresh/30 mb-2">
                <span className="font-bold text-forest-900 block mb-0.5">Quick Kirana Parchi:</span>
                Assemble your grocery list here and send all items together to {STORE_CONFIG.shortName} via WhatsApp to verify stock and availability.
              </div>

              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.packSize}`}
                  className="p-3 rounded-2xl border border-forest-800/15 bg-white shadow-soft-sm flex items-center justify-between gap-3"
                >
                  {/* Thumbnail */}
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-14 h-14 rounded-xl object-cover bg-cream-100 flex-shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    {item.brand && (
                      <span className="text-[10px] uppercase font-bold text-forest-700 tracking-wider block">
                        {item.brand}
                      </span>
                    )}
                    <h4 className="text-xs sm:text-sm font-bold text-charcoal-900 truncate">
                      {item.productName}
                    </h4>
                    <span className="text-[11px] font-bold text-forest-900 bg-cream-100 px-2 py-0.5 rounded-md inline-block mt-0.5 border border-forest-800/10">
                      Pack: {item.packSize}
                    </span>
                  </div>

                  {/* Quantity Controls & Delete */}
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => onRemoveItem(item.productId, item.packSize)}
                      className="p-1 text-charcoal-700 hover:text-tomato-400 transition-colors"
                      title="Remove from list"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5 bg-cream-100 rounded-lg p-0.5 border border-forest-800/15">
                      <button
                        onClick={() => onUpdateQuantity(item.productId, item.packSize, -1)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-white text-charcoal-900 hover:bg-cream-200 text-xs font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-forest-950">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.productId, item.packSize, 1)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-white text-charcoal-900 hover:bg-cream-200 text-xs font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 text-right">
                <button
                  onClick={onClearList}
                  className="text-xs font-bold text-tomato-400 hover:text-tomato-500 hover:underline"
                >
                  Clear all items
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-2xl bg-cream-100 flex items-center justify-center text-forest-700 mx-auto mb-3 border border-forest-800/10">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-forest-950">Your List is Empty</h3>
              <p className="text-xs text-charcoal-700 mt-1 max-w-xs mx-auto">
                Tap "+ Add to Enquiry List" on any grocery item to prepare your combined WhatsApp enquiry.
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold hover:bg-forest-700 transition-colors shadow-soft"
              >
                Browse Grocery Products
              </button>
            </div>
          )}
        </div>

        {/* Drawer Footer: Send to WhatsApp */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-forest-800/10 bg-cream-50 space-y-3">
            <div className="text-xs text-charcoal-800 flex items-center justify-between font-semibold">
              <span>Total Unique Products:</span>
              <span className="font-bold text-forest-950">{items.length} items</span>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-bold text-sm shadow-soft transition-all border border-forest-700"
            >
              <div className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                <MessageCircle className="w-3 h-3 fill-white text-white" />
              </div>
              <span>Send Grocery List on WhatsApp</span>
            </a>

            <p className="text-[11px] text-center text-charcoal-700 leading-tight font-medium">
              Sunil Kirana Store will confirm availability, quantities, and details directly with you on WhatsApp.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
