import React from "react";
import { Search, MessageCircle, CheckCircle2 } from "lucide-react";
import { getWhatsAppUrl, STORE_CONFIG } from "../../config/storeConfig";

export const HowToOrder: React.FC = () => {
  const steps = [
    {
      number: "01",
      icon: <Search className="w-6 h-6 text-forest-700" />,
      title: "Browse Products on the Website",
      description:
        "Explore our 15+ daily grocery categories. Search for brands, select your preferred pack sizes, or build your grocery enquiry list.",
    },
    {
      number: "02",
      icon: <MessageCircle className="w-6 h-6 text-wa" />,
      title: "Tap “Enquire on WhatsApp”",
      description:
        "Click the WhatsApp enquiry button on any product card or send your full list. A pre-filled message with your selected items will open automatically.",
    },
    {
      number: "03",
      icon: <CheckCircle2 className="w-6 h-6 text-mango-400" />,
      title: "Confirm Availability & Details",
      description:
        "Chat directly with Sunil Kirana Store. We confirm live stock, share current pricing, pack your items, and arrange pickup or delivery.",
    },
  ];

  return (
    <section id="how-to-order" className="py-16 md:py-24 bg-forest-900 text-white relative overflow-hidden border-b border-forest-800">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-forest-800/50 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-mango-300 bg-forest-800 px-3.5 py-1.5 rounded-full border border-forest-700 shadow-xs inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-mango-400"></span>
            <span>Simple 3-Step Process</span>
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-cream-100 mt-3 tracking-tight">
            How to Enquire & Order
          </h2>
          <p className="text-sm sm:text-base text-cream-200/90 mt-2">
            No complicated online checkout. Price confirmation, item verification, and orders are handled seamlessly over WhatsApp.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative">
          {steps.map((step, idx) => (
            <div
              key={step.number}
              className="relative p-6 sm:p-8 rounded-3xl bg-forest-950/70 border border-forest-700/60 backdrop-blur-sm flex flex-col justify-between hover:border-mango-400/50 transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-13 h-13 rounded-2xl bg-forest-800 flex items-center justify-center border border-forest-700 shadow-sm">
                    {step.icon}
                  </div>
                  <span className="text-4xl font-black text-forest-700 tracking-wider">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-cream-100 mb-3">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-cream-200/80 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-forest-800 flex items-center justify-between text-xs font-semibold">
                <span className="text-mango-300">Step {idx + 1} of 3</span>
                <span className="text-forest-400">WhatsApp Instant</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner Note */}
        <div className="mt-12 p-6 rounded-2xl bg-forest-800/80 border border-forest-700 text-center max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 shadow-soft">
          <div className="text-left">
            <span className="text-xs font-bold text-mango-300 block uppercase tracking-wide">
              Direct Personal Touch
            </span>
            <p className="text-xs sm:text-sm text-cream-100">
              Need something special not listed on the site? Message us directly on WhatsApp!
            </p>
          </div>
          <a
            href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to ask about custom grocery availability.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-600 active:bg-forest-900 text-white font-bold text-xs sm:text-sm whitespace-nowrap shadow-soft border border-forest-600 transition-all"
          >
            <div className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
              <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
            </div>
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};
