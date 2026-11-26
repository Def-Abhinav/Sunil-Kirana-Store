import React from "react";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "../../config/storeConfig";

export const FloatingWhatsApp: React.FC = () => {
  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      <a
        href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to enquire about grocery items. Please share details.")}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
        aria-label="Chat directly on WhatsApp with Sunil Kirana Store"
      >
        <span className="pointer-events-none hidden sm:inline-block bg-white text-forest-950 px-3 py-1.5 rounded-lg shadow-soft border border-forest-800/15 text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150">
          Enquire on WhatsApp
        </span>

        <span className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-forest-800 group-hover:bg-forest-700 text-white shadow-soft-lg border-2 border-white transition-colors">
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-wa flex items-center justify-center">
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 fill-white text-white" />
          </span>
        </span>
      </a>
    </div>
  );
};
