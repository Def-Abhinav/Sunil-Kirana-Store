import React from "react";
import { ShieldCheck, MapPin, MessageCircle } from "lucide-react";
import { STORE_CONFIG } from "../../config/storeConfig";

export const TrustStrip: React.FC = () => {
  const highlights = [
    {
      icon: <ShieldCheck className="w-5 h-5 text-forest-800" />,
      title: "Quality Products",
      description: "Carefully stocked household brands, grains, pulses, oils, and daily spices.",
    },
    {
      icon: <MapPin className="w-5 h-5 text-forest-800" />,
      title: "Local Convenience",
      description: `Your neighbourhood store ${STORE_CONFIG.address.landmark}, ${STORE_CONFIG.address.city}, open 7 days a week.`,
    },
    {
      icon: <MessageCircle className="w-5 h-5 text-forest-700" />,
      title: "Easy WhatsApp Ordering",
      description: "Add items to your cart and confirm availability directly with the store.",
    },
  ];

  return (
    <section
      aria-label="Store highlights"
      className="bg-white border-b border-line py-6 sm:py-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
          {highlights.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-forest-50 border border-line flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-charcoal-900 leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-charcoal-700 mt-0.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
