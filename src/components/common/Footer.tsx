import React from "react";
import { Store, MessageCircle, MapPin, Clock, ExternalLink } from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";
import { Category } from "../../types";

interface FooterProps {
  onSelectCategory: (categorySlug: string) => void;
  categories?: Category[];
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, categories = [] }) => {
  const handleCategoryClick = (slug: string) => {
    onSelectCategory(slug);
    const el = document.getElementById("products");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-forest-950 text-cream-100/90 pt-12 pb-24 md:pb-10 border-t border-forest-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-forest-900">
          {/* Store Overview */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center text-white border border-forest-700">
                <Store className="w-5 h-5 text-mango-400" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {STORE_CONFIG.name}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-cream-100/75 leading-relaxed">
              Your neighbourhood store for fresh atta, rice, unpolished dals, cooking oils, spices, snacks, and daily household essentials in {STORE_CONFIG.address.city}.
            </p>

            <div className="pt-1">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-semibold transition-colors border border-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-mango-400"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mango-400">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs font-medium text-cream-100/80">
              <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#categories" className="hover:text-white transition-colors">Categories</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Products</a></li>
              <li><a href="#how-to-order" className="hover:text-white transition-colors">How to Order</a></li>
              <li><a href="#why-us" className="hover:text-white transition-colors">Why Choose Us</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Contact</a></li>
              <li className="pt-1">
                <a href="/admin/login" className="text-mango-400 hover:text-mango-300 font-semibold transition-colors">
                  Store Admin Portal &rarr;
                </a>
              </li>
            </ul>
          </div>

          {/* Popular Aisles (from live database categories) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mango-400">
              Store Departments
            </h4>
            {categories.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 text-xs font-medium text-cream-100/80">
                {categories.slice(0, 7).map((cat) => (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="text-left hover:text-white transition-colors truncate"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-cream-100/60">
                Explore groceries in the product catalogue above.
              </p>
            )}
          </div>

          {/* Store Details */}
          <div className="lg:col-span-3 space-y-3 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mango-400">
              Store Details
            </h4>

            <div className="space-y-2.5 text-cream-100/80">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-mango-400 mt-0.5 shrink-0" />
                <span>
                  {STORE_CONFIG.address.line1}, {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}, {STORE_CONFIG.address.state} - {STORE_CONFIG.address.pincode}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-mango-400 mt-0.5 shrink-0" />
                <span>
                  {STORE_CONFIG.businessHours.days}
                  <br />
                  <strong className="text-white font-semibold">
                    {STORE_CONFIG.businessHours.timing}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span>WhatsApp: Direct Order &amp; Enquiries</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-100/65">
          <div>
            &copy; {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.
          </div>

          <div className="flex items-center gap-1.5">
            <span>Website crafted by</span>
            <a
              href={STORE_CONFIG.developer.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-mango-400 hover:text-mango-300 font-semibold inline-flex items-center gap-1 hover:underline transition-colors"
            >
              <span>{STORE_CONFIG.developer.name}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
