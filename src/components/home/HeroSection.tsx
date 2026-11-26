import React from "react";
import { MessageCircle, ArrowRight } from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";

export const HeroSection: React.FC = () => {
  return (
    <section
      id="home"
      className="py-10 sm:py-14 lg:py-20 bg-cream-100 border-b border-forest-800/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Store Introduction & CTAs */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fresh">
              Neighbourhood Grocery Store • {STORE_CONFIG.address.city}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-forest-950 tracking-tight leading-[1.15]">
              Your Everyday Essentials,{" "}
              <span className="text-forest-800">All in One Place.</span>
            </h1>

            <p className="text-sm sm:text-base text-charcoal-700 max-w-lg mx-auto lg:mx-0 font-normal leading-relaxed">
              Fresh chakki atta, basmati rice, unpolished dals, pure oils, spices, and household staples — browse our store inventory and enquire directly on WhatsApp.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
              <a
                href="#products"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-semibold text-sm sm:text-base transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4 text-mango-400 shrink-0" />
              </a>

              <a
                href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to enquire about grocery essentials. Please assist me.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-white hover:bg-cream-50 text-forest-900 font-semibold text-sm sm:text-base border border-forest-800/20 hover:border-forest-800/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span>Enquire on WhatsApp</span>
              </a>
            </div>

            <p className="pt-2 text-xs text-charcoal-700 font-medium">
              Open Daily {STORE_CONFIG.businessHours.timing} • {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}
            </p>
          </div>

          {/* Right Column: Natural Grocery Storefront Photograph */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-forest-800/10 shadow-soft bg-white">
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85"
                alt="Fresh groceries, grains, and kitchen staples at Sunil Kirana Store"
                className="w-full h-64 sm:h-80 lg:h-[400px] object-cover object-center"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
