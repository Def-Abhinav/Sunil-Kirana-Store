import React, { useState, useEffect } from "react";
import {
  MessageCircle,
  Menu,
  X,
  Store,
  Clock,
  ClipboardList,
} from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";

interface NavbarProps {
  enquiryCount: number;
  onOpenEnquiryList: () => void;
  activeSection?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  enquiryCount,
  onOpenEnquiryList,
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
    { label: "Products", href: "#products" },
    { label: "Categories", href: "#categories" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];

  const handleLinkClick = (href: string) => {
    setCurrentHash(href);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim Top Store Info Bar */}
      <div className="bg-forest-800 text-cream-100 text-[11px] sm:text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-3">
        <span className="truncate">{STORE_CONFIG.announcementText}</span>
        <span className="hidden md:inline text-forest-300" aria-hidden="true">•</span>
        <span className="hidden md:inline-flex items-center gap-1.5 text-cream-100/90 whitespace-nowrap shrink-0">
          <Clock className="w-3.5 h-3.5 text-mango-400" />
          <span>{STORE_CONFIG.businessHours.timing}</span>
        </span>
      </div>

      {/* Main Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="glass-nav border-b border-forest-800/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 sm:h-[72px]">
            {/* Store Logo & Brand Name */}
            <a
              href="#home"
              onClick={() => handleLinkClick("#home")}
              className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0 rounded-lg py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-forest-800 flex items-center justify-center text-white shrink-0">
                <Store className="w-5 h-5 text-mango-400" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-base sm:text-lg font-bold tracking-tight text-forest-950 leading-tight whitespace-nowrap">
                  {STORE_CONFIG.name}
                </span>
                <span className="hidden sm:block text-[11px] text-charcoal-700 font-medium leading-tight whitespace-nowrap">
                  {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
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

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Enquiry List Button */}
              <button
                type="button"
                onClick={onOpenEnquiryList}
                className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl border border-forest-800/15 hover:border-forest-800/35 bg-white hover:bg-cream-50 text-charcoal-900 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                title="View your grocery enquiry list"
                aria-label={`View your grocery enquiry list (${enquiryCount} items)`}
              >
                <ClipboardList className="w-4 h-4 text-forest-800 shrink-0" />
                <span className="hidden sm:inline">Enquiry List</span>
                {enquiryCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-bold leading-none text-forest-950 bg-mango-400 rounded-full">
                    {enquiryCount}
                  </span>
                )}
              </button>

              {/* Prominent WhatsApp CTA */}
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-1"
                aria-label="Order or enquire on WhatsApp"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center shrink-0">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span className="hidden sm:inline">WhatsApp Enquiry</span>
                <span className="sm:hidden">WhatsApp</span>
              </a>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-charcoal-900 hover:bg-forest-800/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-cream-50 border-t border-forest-800/10 px-4 pt-3 pb-5 space-y-3 shadow-soft">
            <div className="divide-y divide-forest-800/10 bg-white rounded-xl border border-forest-800/10 overflow-hidden">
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
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-forest-800" />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEnquiryList();
                }}
                className="w-full h-10 flex items-center justify-center gap-2 rounded-xl border border-forest-800/15 bg-white text-charcoal-900 font-semibold text-sm"
              >
                <ClipboardList className="w-4 h-4 text-forest-800" />
                <span>Grocery Enquiry List ({enquiryCount})</span>
              </button>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-10 flex items-center justify-center gap-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-semibold text-sm transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                <span>Start WhatsApp Enquiry</span>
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
