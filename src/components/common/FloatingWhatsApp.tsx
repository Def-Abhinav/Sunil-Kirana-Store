import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";

export const FloatingWhatsApp: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState(true);

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
      {/* Tooltip bubble on desktop */}
      {showTooltip && (
        <div className="hidden sm:flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-soft-lg border border-forest-800/20 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-forest-950 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-wa animate-pulse"></span>
              Enquire on WhatsApp
            </span>
            <span className="text-[11px] text-charcoal-700 font-medium">
              Check availability & prices directly
            </span>
          </div>
          <button
            onClick={() => setShowTooltip(false)}
            className="p-1 text-charcoal-700 hover:text-charcoal-950 transition-colors"
            aria-label="Dismiss tooltip"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Action Button */}
      <a
        href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to enquire about grocery items. Please share details.")}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white shadow-soft-lg hover:shadow-card-hover transform hover:scale-108 transition-all duration-300 border-2 border-forest-700 focus:outline-none focus:ring-4 focus:ring-forest-600/40"
        aria-label="Chat directly on WhatsApp with Sunil Kirana Store"
      >
        {/* Pulsing ring */}
        <span className="absolute -inset-1 rounded-full bg-forest-600/30 animate-ping group-hover:opacity-0 transition-opacity pointer-events-none" />

        <div className="w-8 h-8 rounded-full bg-wa flex items-center justify-center shadow-xs">
          <MessageCircle className="w-5 h-5 fill-white text-white" />
        </div>

        {/* Small live badge */}
        <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-mango-400 border-2 border-white rounded-full"></span>
      </a>
    </div>
  );
};
