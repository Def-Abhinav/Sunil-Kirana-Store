import React, { useState, useEffect } from "react";
import { 
  MessageCircle, 
  Menu, 
  X, 
  Store, 
  Clock, 
  ChevronRight,
  ClipboardList,
  Home,
  ShoppingBag,
  Grid,
  Info,
  Phone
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

  // Track scroll position to update active hash dynamically
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["contact", "about", "products", "categories", "home"];
      const scrollPos = window.scrollY + 200;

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
    { label: "Home", href: "#home", icon: <Home className="w-3.5 h-3.5" /> },
    { label: "All Products", href: "#products", icon: <ShoppingBag className="w-3.5 h-3.5" /> },
    { label: "Categories", href: "#categories", icon: <Grid className="w-3.5 h-3.5" /> },
    { label: "About Us", href: "#about", icon: <Info className="w-3.5 h-3.5" /> },
    { label: "Contact", href: "#contact", icon: <Phone className="w-3.5 h-3.5" /> },
  ];

  const handleLinkClick = (href: string) => {
    setCurrentHash(href);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-200 shadow-soft-sm">
      {/* Top Harvest Announcement Bar */}
      <div className="bg-forest-900 text-cream-100 text-xs py-2 px-4 text-center font-medium border-b border-forest-800 tracking-wide flex items-center justify-center gap-3">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-mango-400 animate-pulse"></span>
          <span>{STORE_CONFIG.announcementText}</span>
        </span>
        <span className="hidden md:inline-block text-forest-500">•</span>
        <span className="hidden md:inline-flex items-center gap-1.5 text-cream-200">
          <Clock className="w-3.5 h-3.5 text-mango-400" />
          <span>{STORE_CONFIG.businessHours.timing}</span>
        </span>
        <span className="hidden lg:inline-block text-forest-500">•</span>
        <span className="hidden lg:inline-block text-cream-200">
          {STORE_CONFIG.address.city}, {STORE_CONFIG.address.state}
        </span>
      </div>

      {/* Main Navigation Bar */}
      <nav className="glass-nav border-b border-forest-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Store Logo & Brand Name */}
            <a 
              href="#home" 
              onClick={() => handleLinkClick("#home")}
              className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-forest-600 rounded-xl p-1"
            >
              <div className="w-12 h-12 rounded-2xl bg-forest-800 flex items-center justify-center text-white shadow-soft group-hover:bg-forest-700 transition-colors border border-forest-700/60">
                <Store className="w-6 h-6 text-mango-400" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black tracking-tight text-forest-950 leading-tight">
                    {STORE_CONFIG.name}
                  </span>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-mango-100 text-mango-800 border border-mango-300">
                    Fresh Kirana
                  </span>
                </div>
                <span className="text-xs text-charcoal-700 font-semibold tracking-wide">
                  Daily Grocery & Daily Needs • {STORE_CONFIG.address.city}
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links — Individual Boxed Buttons */}
            <div className="hidden lg:flex items-center space-x-2">
              {navLinks.map((link) => {
                const isActive = currentHash === link.href;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    className={`nav-box-btn ${isActive ? "active" : ""}`}
                  >
                    <span className={isActive ? "text-mango-300" : "text-forest-700"}>
                      {link.icon}
                    </span>
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Right Action Boxed Buttons */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Grocery Enquiry List (Parchi Mode) Boxed Button */}
              <button
                onClick={onOpenEnquiryList}
                className="relative inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-forest-800/15 hover:border-forest-600 bg-white hover:bg-forest-50 text-charcoal-900 text-xs sm:text-sm font-semibold transition-all shadow-nav-btn hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-forest-600"
                title="View your grocery enquiry list"
                aria-label="View your grocery enquiry list"
              >
                <ClipboardList className="w-4 h-4 text-forest-700" />
                <span className="hidden sm:inline">Enquiry List</span>
                {enquiryCount > 0 && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-tomato-400 rounded-full animate-pulse-subtle">
                    {enquiryCount}
                  </span>
                )}
              </button>

              {/* Prominent WhatsApp Enquiry Boxed Button */}
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white text-xs sm:text-sm font-bold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 border border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-600"
                aria-label="Order or enquire on WhatsApp"
              >
                <div className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-3.5 h-3.5 fill-white text-white" />
                </div>
                <span className="hidden sm:inline">WhatsApp Enquiry</span>
                <span className="sm:hidden">WhatsApp</span>
              </a>

              {/* Mobile Hamburger Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-charcoal-900 bg-white border border-forest-800/15 hover:bg-forest-50 focus:outline-none focus:ring-2 focus:ring-forest-600"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Boxed Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-cream-50/98 backdrop-blur-md border-b border-forest-900/10 px-4 pt-4 pb-6 space-y-3 shadow-soft-lg animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {navLinks.map((link) => {
                const isActive = currentHash === link.href;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    className={`flex items-center justify-between p-3 rounded-xl border font-semibold text-sm transition-all ${
                      isActive
                        ? "bg-forest-800 text-white border-forest-800 shadow-sm"
                        : "bg-white text-charcoal-900 border-forest-800/15 hover:bg-forest-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={isActive ? "text-mango-300" : "text-forest-700"}>
                        {link.icon}
                      </span>
                      <span>{link.label}</span>
                    </span>
                    <ChevronRight className={`w-4 h-4 ${isActive ? "text-mango-300" : "text-charcoal-700/50"}`} />
                  </a>
                );
              })}
            </div>

            <div className="pt-3 border-t border-forest-800/10 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEnquiryList();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-forest-800/20 bg-white text-charcoal-900 font-bold text-sm shadow-sm"
              >
                <ClipboardList className="w-4 h-4 text-forest-700" />
                <span>Open Grocery Enquiry List ({enquiryCount})</span>
              </button>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-forest-800 text-white font-bold text-sm shadow-soft border border-forest-700"
              >
                <div className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-3.5 h-3.5 fill-white text-white" />
                </div>
                <span>Start Direct WhatsApp Enquiry</span>
              </a>

              <div className="text-center text-xs text-charcoal-700 font-medium pt-1">
                Open Daily: {STORE_CONFIG.businessHours.timing} • {STORE_CONFIG.address.city}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
