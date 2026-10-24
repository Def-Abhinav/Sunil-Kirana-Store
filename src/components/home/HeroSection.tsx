import React from "react";
import { MessageCircle, ArrowRight, ShieldCheck, Sparkles, Store, ShoppingBag, CheckCircle2 } from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";

export const HeroSection: React.FC = () => {
  return (
    <section id="home" className="relative overflow-hidden pt-6 pb-16 md:pt-14 md:pb-24 bg-gradient-to-b from-cream-100 via-cream-50 to-cream-100 border-b border-forest-800/10">
      {/* Decorative Warm Ambient Elements */}
      <div className="absolute top-0 right-0 -mr-28 -mt-28 w-[500px] h-[500px] rounded-full bg-mango-200/35 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-28 -mb-28 w-[500px] h-[500px] rounded-full bg-forest-200/30 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Confident Marketing Copy & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-forest-800/20 text-forest-900 text-xs sm:text-sm font-bold tracking-wide shadow-nav-btn">
              <span className="w-2.5 h-2.5 rounded-full bg-mango-400"></span>
              <span>Your Trusted Neighbourhood Kirana</span>
              <span className="text-forest-400">•</span>
              <span className="text-fresh font-semibold">{STORE_CONFIG.address.city}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-forest-950 tracking-tight leading-[1.12]">
              Your Everyday Essentials,{" "}
              <span className="block text-forest-800 bg-gradient-to-r from-forest-900 via-forest-700 to-fresh bg-clip-text text-transparent">
                All in One Place.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg md:text-xl text-charcoal-800/90 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              From everyday groceries to household favourites, discover what you need and connect directly with your neighbourhood store.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <a
                href="#products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-bold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 border border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-2"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4 text-mango-300" />
              </a>

              <a
                href={getWhatsAppUrl("Hello Sunil Kirana Store, I would like to enquire about grocery essentials. Please assist me.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white hover:bg-cream-50 active:bg-cream-100 text-forest-900 font-bold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 border-2 border-forest-800/20 hover:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-2"
              >
                <div className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-3.5 h-3.5 fill-white text-white" />
                </div>
                <span>Enquire on WhatsApp</span>
              </a>
            </div>

            {/* Factual Trust Indicators */}
            <div className="pt-8 border-t border-forest-800/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-white border border-forest-800/10 shadow-xs text-forest-800">
                  <ShieldCheck className="w-4 h-4 text-forest-700" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest-950">100% Genuine</h4>
                  <p className="text-[11px] text-charcoal-700">Trusted brands</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-white border border-forest-800/10 shadow-xs text-forest-800">
                  <Sparkles className="w-4 h-4 text-mango-500" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest-950">Fresh Staples</h4>
                  <p className="text-[11px] text-charcoal-700">Daily replenishment</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-white border border-forest-800/10 shadow-xs text-forest-800">
                  <MessageCircle className="w-4 h-4 text-fresh" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest-950">Quick Assistance</h4>
                  <p className="text-[11px] text-charcoal-700">Direct WhatsApp</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-white border border-forest-800/10 shadow-xs text-forest-800">
                  <Store className="w-4 h-4 text-tomato-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest-950">15+ Categories</h4>
                  <p className="text-[11px] text-charcoal-700">Kitchen & home needs</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Upgraded Grocery-Product Composition */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer decorative glow frame */}
              <div className="absolute inset-0 bg-gradient-to-tr from-forest-800 via-mango-400 to-tomato-400 rounded-3xl transform rotate-1 scale-[1.02] opacity-25 filter blur-xs"></div>
              
              {/* Main Visual Image Card */}
              <div className="relative rounded-3xl overflow-hidden shadow-soft-lg border-4 border-white bg-white">
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80"
                  alt="Sunil Kirana Store fresh groceries and kitchen staples"
                  className="w-full h-80 sm:h-[420px] object-cover object-center transform hover:scale-104 transition-transform duration-700"
                  loading="eager"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/25 to-transparent" />

                {/* Overlay Text */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-mango-400 text-forest-950 text-[11px] font-extrabold uppercase tracking-wider mb-2">
                    Harvest Fresh Quality
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-cream-100 leading-snug">
                    Pulses, Spices, Flour, Oils & Daily Needs in {STORE_CONFIG.address.city}
                  </h3>
                </div>
              </div>

              {/* Floating Highlight Badge 1 (Top Left) */}
              <div className="absolute -top-4 -left-4 sm:-left-6 bg-white/98 backdrop-blur-md p-3.5 rounded-2xl shadow-soft border border-forest-800/15 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-forest-50 flex items-center justify-center text-forest-800">
                  <ShoppingBag className="w-5 h-5 text-forest-700" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-forest-950">15+ Departments</span>
                  <span className="block text-[11px] text-charcoal-700 font-medium">All pantry staples</span>
                </div>
              </div>

              {/* Floating Highlight Badge 2 (Bottom Right) */}
              <div className="absolute -bottom-5 -right-4 sm:-right-6 bg-forest-900 text-white p-3.5 rounded-2xl shadow-soft-lg border border-forest-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-wa/20 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-wa fill-wa/20" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-cream-100">WhatsApp First</span>
                  <span className="block text-[11px] text-mango-300 font-medium">Enquire & Confirm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
