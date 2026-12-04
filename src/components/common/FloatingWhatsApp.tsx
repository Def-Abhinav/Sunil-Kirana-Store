import React from "react";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "../../config/storeConfig";

export const FloatingWhatsApp: React.FC = () => {
  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40">
      <a
        href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to enquire about grocery items. Please share details.")}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-2"
        aria-label="Chat directly on WhatsApp with Sunil Kirana Store"
      >
        <span className="pointer-events-none hidden md:inline-block bg-white text-charcoal-900 px-3 py-1.5 rounded-lg shadow-soft border border-line text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150">
          Order on WhatsApp
        </span>

        <span className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-forest-800 group-hover:bg-forest-700 text-white shadow-soft-lg border-2 border-white transition-colors">
          <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-wa flex items-center justify-center">
            <MessageCircle className="w-4 h-4 md:w-5 md:h-5 fill-white text-white" />
          </span>
        </span>
      </a>
    </div>
  );
};
