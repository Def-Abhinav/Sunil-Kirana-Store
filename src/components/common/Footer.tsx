import React from "react";
import { Store, MessageCircle, MapPin, Clock, ExternalLink } from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";
import { CATEGORIES_DATA } from "../../data/categoriesData";

import { Category } from "../../types";

interface FooterProps {
  onSelectCategory: (categorySlug: string) => void;
  categories?: Category[];
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, categories }) => {
  const displayCategories = categories && categories.length > 0 ? categories : CATEGORIES_DATA;

  const handleCategoryClick = (slug: string) => {
    onSelectCategory(slug);
    const el = document.getElementById("products");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-forest-950 text-cream-200/90 pt-16 pb-10 border-t border-forest-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-forest-900/80">
          {/* Store Overview */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-forest-800 flex items-center justify-center text-white shadow-soft border border-forest-700">
                <Store className="w-5 h-5 text-mango-400" />
              </div>
              <span className="text-xl font-black tracking-tight text-cream-100">
                {STORE_CONFIG.name}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-cream-200/80 leading-relaxed font-normal">
              Your neighbourhood store for fresh atta, premium rice, unpolished dals, cooking oils, pure spices, snacks, and daily household essentials in {STORE_CONFIG.address.city}. Dedicated to honest quality and convenient WhatsApp ordering.
            </p>

            <div className="pt-2">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold shadow-soft transition-colors border border-forest-700"
              >
                <div className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </div>
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-mango-300">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <a href="#home" className="hover:text-cream-100 transition-colors">Home</a>
              </li>
              <li>
                <a href="#products" className="hover:text-cream-100 transition-colors">All Products</a>
              </li>
              <li>
                <a href="#categories" className="hover:text-cream-100 transition-colors">Categories</a>
              </li>
              <li>
                <a href="#how-to-order" className="hover:text-cream-100 transition-colors">How to Order</a>
              </li>
              <li>
                <a href="#why-us" className="hover:text-cream-100 transition-colors">Why Choose Us</a>
              </li>
              <li>
                <a href="#about" className="hover:text-cream-100 transition-colors">About Us</a>
              </li>
              <li>
                <a href="#contact" className="hover:text-cream-100 transition-colors">Contact</a>
              </li>
              <li className="pt-1">
                <a href="/admin/login" className="text-mango-400 hover:text-mango-300 font-bold transition-colors">
                  Store Admin Portal &rarr;
                </a>
              </li>
            </ul>
          </div>

          {/* Featured Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-mango-300">
              Popular Aisles
            </h4>
            <div className="grid grid-cols-1 gap-2 text-xs font-medium">
              {displayCategories.slice(0, 7).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.slug)}
                  className="text-left hover:text-cream-100 transition-colors truncate"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Store Timings & Address */}
          <div className="lg:col-span-3 space-y-3 text-xs">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-mango-300">
              Store Details
            </h4>
            
            <div className="space-y-2.5 text-cream-200/80 font-medium">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-mango-400 mt-0.5 flex-shrink-0" />
                <span>
                  {STORE_CONFIG.address.line1}, {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}, {STORE_CONFIG.address.state} - {STORE_CONFIG.address.pincode}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-mango-400 mt-0.5 flex-shrink-0" />
                <span>
                  {STORE_CONFIG.businessHours.days}
                  <br />
                  <strong className="text-cream-100 font-bold">{STORE_CONFIG.businessHours.timing}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-wa flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </div>
                <span>WhatsApp: Direct Order & Enquiries</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Credits & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-300/70 font-medium">
          <div>
            &copy; {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.
          </div>

          {/* Developer Credit linking to https://rynostar.xo.je */}
          <div className="flex items-center gap-1.5">
            <span>Website crafted by</span>
            <a
              href={STORE_CONFIG.developer.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-mango-400 hover:text-mango-300 font-bold inline-flex items-center gap-1 hover:underline transition-colors"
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
