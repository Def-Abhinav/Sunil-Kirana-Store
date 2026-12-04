import React, { useState, useEffect } from "react";
import {
  MessageCircle,
  Menu,
  X,
  Store,
  Clock,
  ShoppingCart,
  Search,
} from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentHash, setCurrentHash] = useState("#home");

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["contact", "about", "products", "categories", "home"];
      const scrollPos = window.scrollY + 180;

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80
      ) {
        setCurrentHash("#contact");
        return;
      }

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el && el.offsetTop <= scrollPos) {
          setCurrentHash(`#${section}`);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Categories", href: "#categories" },
    { label: "Products", href: "#products" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];

  const handleLinkClick = (href: string) => {
    setCurrentHash(href);
    setMobileMenuOpen(false);
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit();
    } else {
      const el = document.getElementById("products");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Minimal Announcement Bar */}
      <div className="bg-forest-800 text-cream-100 text-[11px] sm:text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-3">
        <span className="truncate">{STORE_CONFIG.announcementText}</span>
        <span className="hidden md:inline text-forest-300/60" aria-hidden="true">•</span>
        <span className="hidden md:inline-flex items-center gap-1.5 text-cream-100/90 whitespace-nowrap shrink-0">
          <Clock className="w-3.5 h-3.5 text-mango-400" />
          <span>{STORE_CONFIG.businessHours.timing}</span>
        </span>
      </div>

      {/* Main Navigation Header */}
      <nav aria-label="Primary navigation" className="glass-nav border-b border-line">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 h-16 sm:h-[72px]">
            {/* Store Logo & Brand */}
            <a
              href="#home"
              onClick={() => handleLinkClick("#home")}
              className="flex items-center gap-2 sm:gap-2.5 min-w-0 rounded-lg py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-forest-800 flex items-center justify-center text-white shrink-0 shadow-nav-btn">
                <Store className="w-4 h-4 sm:w-5 sm:h-5 text-mango-400" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-charcoal-900 leading-tight truncate">
                  {STORE_CONFIG.name}
                </span>
                <span className="hidden sm:block text-[11px] text-charcoal-700 font-medium leading-tight whitespace-nowrap">
                  {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}
                </span>
              </div>
            </a>

            {/* Prominent Search Field (Desktop / Tablet) */}
            <form
              onSubmit={handleSearchFormSubmit}
              role="search"
              className="hidden md:flex flex-1 max-w-xs lg:max-w-sm xl:max-w-md relative"
            >
              <Search className="w-4 h-4 text-charcoal-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="header-product-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search atta, dal, oil, spices..."
                aria-label="Search grocery products"
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-white border border-line text-xs sm:text-sm text-charcoal-900 placeholder:text-charcoal-700/70 focus:outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-charcoal-700 hover:text-charcoal-900 rounded"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
              {navLinks.map((link) => {
                const isActive = currentHash === link.href;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={`nav-link ${isActive ? "active" : ""}`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* My Cart Button */}
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl border border-line hover:border-forest-700/40 bg-white hover:bg-cream-50 text-charcoal-900 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shadow-nav-btn focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
                title="View Cart"
                aria-label={`View Cart (${cartCount} items)`}
              >
                <ShoppingCart className="w-4 h-4 text-forest-800 shrink-0" />
                <span className="hidden sm:inline">My Cart</span>
                {cartCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 text-[11px] font-bold leading-none text-charcoal-900 bg-mango-400 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* WhatsApp Enquiry CTA */}
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shadow-nav-btn focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-1"
                aria-label="Enquire on WhatsApp"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span className="hidden xl:inline">WhatsApp Enquiry</span>
                <span className="hidden min-[400px]:inline xl:hidden">WhatsApp</span>
              </a>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-charcoal-900 hover:bg-forest-800/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Compact Search Bar (< md) */}
          <div className="md:hidden pb-3">
            <form onSubmit={handleSearchFormSubmit} role="search" className="relative">
              <Search className="w-4 h-4 text-charcoal-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search groceries, brands, packs..."
                aria-label="Search grocery products"
                className="w-full h-10 pl-9 pr-9 rounded-xl bg-white border border-line text-sm text-charcoal-900 placeholder:text-charcoal-700/70 focus:outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-charcoal-700 hover:text-charcoal-900"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-cream-100 border-t border-line px-4 pt-3 pb-5 space-y-3 shadow-soft animate-fade-soft">
            <div className="divide-y divide-line bg-white rounded-xl border border-line overflow-hidden">
              {navLinks.map((link) => {
                const isActive = currentHash === link.href;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center justify-between px-4 py-3 text-sm transition-colors ${
                      isActive
                        ? "bg-forest-50 text-forest-800 font-semibold"
                        : "text-charcoal-900 font-medium hover:bg-cream-50"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-forest-800" />}
                  </a>
                );
              })}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCart();
                }}
                className="w-full h-11 flex items-center justify-center gap-2 rounded-xl border border-line bg-white text-charcoal-900 font-semibold text-sm"
              >
                <ShoppingCart className="w-4 h-4 text-forest-800" />
                <span>View Cart ({cartCount})</span>
              </button>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-semibold text-sm transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span>Order on WhatsApp</span>
              </a>

              <p className="text-center text-xs text-charcoal-700 pt-1">
                Open Daily: {STORE_CONFIG.businessHours.timing} • {STORE_CONFIG.address.city}
              </p>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
