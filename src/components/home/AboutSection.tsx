import React from "react";
import { CheckCircle2 } from "lucide-react";
import { STORE_CONFIG } from "../../config/storeConfig";

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-12 md:py-16 bg-cream-100 border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Natural Grocery Store Photograph */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-forest-800/10 shadow-soft bg-white">
              <img
                src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80"
                alt="Sunil Kirana Store grocery shelves and daily essentials"
                className="w-full h-72 sm:h-96 object-cover object-center"
                loading="lazy"
              />
            </div>
          </div>

          {/* Store Story */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fresh">
              About Our Store
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold text-forest-950 tracking-tight leading-snug">
              A Trusted Neighbourhood Kirana for Every Home in {STORE_CONFIG.address.city}
            </h2>

            <div className="space-y-3.5 text-sm sm:text-base text-charcoal-800 leading-relaxed font-normal">
              <p>
                Welcome to <strong className="font-semibold text-forest-950">{STORE_CONFIG.name}</strong>, located {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}. We are a neighbourhood grocery store focused on supplying fresh, authentic, and carefully stocked everyday staples.
              </p>
              <p>
                From chakki-ground wheat atta, basmati rice, and unpolished dals to pure desi ghee, regional spices, morning tea, and home cleaning essentials, we stock what your household relies on daily.
              </p>
              <blockquote className="text-sm text-charcoal-800 border-l-2 border-forest-800 pl-4 py-1 italic">
                “Our promise is straightforward: genuine grocery brands with quick, personal WhatsApp communication.”
              </blockquote>
            </div>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-charcoal-900">
                  Clean &amp; unadulterated food staples
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-charcoal-900">
                  Quick WhatsApp stock confirmation
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-charcoal-900">
                  Trusted Indian household brands
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-fresh mt-0.5 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-charcoal-900">
                  Friendly local service in {STORE_CONFIG.address.city}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
