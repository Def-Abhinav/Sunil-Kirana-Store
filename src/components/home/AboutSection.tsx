import React from "react";
import { Store, CheckCircle2, MapPin, Heart } from "lucide-react";
import { STORE_CONFIG } from "../../config/storeConfig";

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-16 md:py-24 bg-cream-100 border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Visual Showcase on Left */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-soft-lg border-4 border-white bg-white">
              <img
                src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80"
                alt="Sunil Kirana Store neighbourhood grocery shelf"
                className="w-full h-80 sm:h-96 object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="text-xs uppercase font-extrabold tracking-wider text-mango-300">
                  {STORE_CONFIG.address.city}, {STORE_CONFIG.address.state}
                </span>
                <p className="text-sm font-bold text-cream-100 mt-1">
                  Serving your family with authentic daily essentials and honest local hospitality.
                </p>
              </div>
            </div>

            {/* Corner Card */}
            <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-white p-4 rounded-2xl shadow-soft border border-forest-800/15 max-w-[210px]">
              <div className="flex items-center gap-2 mb-1">
                <Store className="w-5 h-5 text-forest-700" />
                <span className="text-xs font-bold text-forest-950">Local Kirana</span>
              </div>
              <p className="text-[11px] text-charcoal-700 font-medium">
                Fresh batches of daily essentials restocked consistently.
              </p>
            </div>
          </div>

          {/* Text Content on Right */}
          <div className="lg:col-span-7 space-y-6">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-forest-800 bg-white px-3.5 py-1.5 rounded-full border border-forest-800/20 shadow-xs inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-fresh"></span>
              <span>About Our Store</span>
            </span>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-forest-950 tracking-tight leading-tight">
              A Trusted Neighbourhood Kirana for Every Indian Home
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-charcoal-800/85 leading-relaxed">
              <p>
                Welcome to <strong>{STORE_CONFIG.name}</strong>, located at {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}. We are a dedicated neighbourhood grocery store founded to provide our local community with fresh, authentic, and carefully stocked everyday staples.
              </p>
              <p>
                From chakki-ground wheat atta, fragrant basmati rice, and unpolished dals to pure desi ghee, aromatic regional masalas, morning tea, and reliable home cleaning products, we take pride in stocking what your household needs every single day.
              </p>
              <p className="text-xs sm:text-sm italic text-charcoal-800/80 bg-white p-4 rounded-2xl border border-forest-800/15 shadow-xs">
                “Our mission is simple: offer genuine quality grocery brands with the convenience of quick WhatsApp communication, right at your fingertips.”
              </p>
            </div>

            {/* Core Values List */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-charcoal-900">
                  Clean & unadulterated food staples
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-charcoal-900">
                  Transparent stock & quick WhatsApp response
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-charcoal-900">
                  Reliable Indian household brands
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-charcoal-900">
                  Friendly local neighbourhood support
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
