import React from "react";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "../../config/storeConfig";

export const HowToOrder: React.FC = () => {
  const steps = [
    {
      number: "01",
      title: "Browse Store Inventory",
      description:
        "Explore our grocery categories, search for trusted brands, pick your preferred pack sizes, or add items to your enquiry list.",
    },
    {
      number: "02",
      title: "Send Your Enquiry on WhatsApp",
      description:
        "Tap “Enquire on WhatsApp” on any item or send your full list. A pre-filled message with your items opens automatically.",
    },
    {
      number: "03",
      title: "Confirm & Collect or Deliver",
      description:
        "Chat directly with Sunil Kirana Store. We confirm live stock, share current rates, pack your order, and arrange pickup or local delivery.",
    },
  ];

  return (
    <section id="how-to-order" className="py-12 md:py-16 bg-forest-800 text-white border-b border-forest-900/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-mango-300">
            Simple 3-Step Process
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-cream-100 mt-1.5 tracking-tight">
            How to Enquire &amp; Order
          </h2>
          <p className="text-sm text-cream-100/85 mt-1.5 leading-relaxed">
            No complicated online checkout. Item availability, rates, and orders are handled directly over WhatsApp.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="p-6 rounded-2xl bg-forest-900/50 border border-forest-700/80 flex flex-col"
            >
              <span className="text-xs font-bold tracking-wider text-mango-400 mb-2">
                STEP {step.number}
              </span>
              <h3 className="text-base sm:text-lg font-semibold text-cream-100 mb-2 leading-snug">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-cream-100/80 leading-relaxed font-normal">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Direct Enquiry Strip */}
        <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-forest-900/60 border border-forest-700/80 max-w-3xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-mango-300">
              Need something else?
            </p>
            <p className="text-sm text-cream-100 mt-0.5 leading-relaxed">
              Looking for an item not listed on the website? Message us directly on WhatsApp.
            </p>
          </div>
          <a
            href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to ask about custom grocery availability.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-white hover:bg-cream-100 text-forest-950 font-semibold text-xs sm:text-sm whitespace-nowrap transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-mango-400"
          >
            <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
              <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
            </span>
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};
