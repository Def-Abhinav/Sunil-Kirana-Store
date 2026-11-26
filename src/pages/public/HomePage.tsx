import React, { useState, useEffect, useMemo, useRef } from "react";
import { Navbar } from "../../components/common/Navbar";
import { HeroSection } from "../../components/home/HeroSection";
import { CategorySection } from "../../components/home/CategorySection";
import { ProductCatalogue } from "../../components/products/ProductCatalogue";
import { HowToOrder } from "../../components/home/HowToOrder";
import { WhyChooseUs } from "../../components/home/WhyChooseUs";
import { AboutSection } from "../../components/home/AboutSection";
import { ContactSection } from "../../components/home/ContactSection";
import { Footer } from "../../components/common/Footer";
import { ProductQuickViewModal } from "../../components/products/ProductQuickViewModal";
import { EnquiryListDrawer } from "../../components/products/EnquiryListDrawer";
import { FloatingWhatsApp } from "../../components/common/FloatingWhatsApp";

import { getPublicProducts } from "../../services/productService";
import { getPublicCategories } from "../../services/categoryService";
import { isSupabaseConfigured } from "../../lib/supabase";
import { Product, Category, EnquiryListItem } from "../../types";
import { Check, ClipboardList, Database, X } from "lucide-react";

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewVariant, setQuickViewVariant] = useState<string>("");
  const [isEnquiryDrawerOpen, setIsEnquiryDrawerOpen] = useState<boolean>(false);

  // Enquiry list state (persisted in localStorage for convenience)
  const [enquiryList, setEnquiryList] = useState<EnquiryListItem[]>(() => {
    try {
      const saved = localStorage.getItem("sunil_kirana_enquiry_list");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("sunil_kirana_enquiry_list", JSON.stringify(enquiryList));
    } catch (e) {
      console.error("Failed to save enquiry list", e);
    }
  }, [enquiryList]);

  // Load products and categories from Supabase database
  useEffect(() => {
    const fetchCatalogData = async () => {
      setLoading(true);
      setDbError(null);

      if (!isSupabaseConfigured()) {
        setDbError(
          "Supabase database connection is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local file to enable live database browsing."
        );
        setLoading(false);
        return;
      }

      try {
        const [prodData, catData] = await Promise.all([
          getPublicProducts(),
          getPublicCategories(),
        ]);
        setProducts(prodData);
        setCategories(catData);
      } catch (err: any) {
        console.error("Failed to fetch public catalogue:", err);
        setDbError(err.message || "Failed to load product catalogue from database.");
      } finally {
        setLoading(false);
      }
    };

    fetchCatalogData();
  }, []);

  // Set of product IDs currently in list for quick checks
  const enquiryListIds = useMemo(() => {
    return new Set(enquiryList.map((item) => item.productId));
  }, [enquiryList]);

  // Add item to grocery list
  const handleAddToList = (product: Product, variant: string) => {
    const packSize = variant || product.packSize;

    setEnquiryList((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.packSize === packSize
      );

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx].quantity += 1;
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            brand: product.brand,
            packSize: packSize,
            quantity: 1,
            image: product.image,
            category: product.category,
          },
        ];
      }
    });

    // Show compact auto-dismissing toast
    setToastMessage(`Added "${product.name}" (${packSize}) to your Grocery List`);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Update item quantity in drawer
  const handleUpdateQuantity = (productId: string, packSize: string, delta: number) => {
    setEnquiryList((prev) => {
      return prev
        .map((item) => {
          if (item.productId === productId && item.packSize === packSize) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as EnquiryListItem[];
    });
  };

  // Remove item from drawer
  const handleRemoveItem = (productId: string, packSize: string) => {
    setEnquiryList((prev) =>
      prev.filter((item) => !(item.productId === productId && item.packSize === packSize))
    );
  };

  // Clear entire list
  const handleClearList = () => {
    setEnquiryList([]);
  };

  // Quick view handler
  const handleOpenQuickView = (product: Product, selectedVariant: string) => {
    setQuickViewProduct(product);
    setQuickViewVariant(selectedVariant);
  };

  const handleCloseQuickView = () => {
    setQuickViewProduct(null);
    setQuickViewVariant("");
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-cream-100 text-charcoal-900 selection:bg-forest-800 selection:text-cream-100 font-sans">
      {/* Compact Dismissible Toast Notification */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          aria-label="Notifications"
          className="fixed bottom-20 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-md z-50 bg-forest-950 text-white px-3.5 py-2.5 rounded-2xl shadow-soft-lg flex items-center justify-between gap-2.5 border border-forest-800 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-5 h-5 rounded-full bg-fresh/20 text-fresh flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-cream-100 truncate">{toastMessage}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsEnquiryDrawerOpen(true);
              }}
              className="font-bold text-mango-300 hover:text-mango-200 underline inline-flex items-center gap-1 whitespace-nowrap px-1.5 py-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-mango-400"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>View</span>
            </button>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="p-1 rounded-lg text-cream-200/80 hover:text-white hover:bg-forest-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mango-400"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* Database Setup Notice if Unconfigured */}
      {dbError && (
        <aside
          aria-label="Database Setup Notice"
          className="bg-forest-950 text-cream-100 px-4 py-2.5 text-xs border-b border-forest-800 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 max-w-4xl mx-auto w-full justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-mango-400 flex-shrink-0" />
              <span>
                <strong>Database Setup Notice:</strong> Supabase credentials are not configured in <code className="bg-forest-900 px-1 py-0.5 rounded font-mono text-[11px]">.env.local</code>.
              </span>
            </div>
            <a
              href="/admin/login"
              className="text-mango-400 hover:text-mango-300 font-bold underline whitespace-nowrap"
            >
              Configure in Admin &rarr;
            </a>
          </div>
        </aside>
      )}

      {/* Navigation Bar with Individual Boxed Buttons */}
      <Navbar
        enquiryCount={enquiryList.reduce((acc, curr) => acc + curr.quantity, 0)}
        onOpenEnquiryList={() => setIsEnquiryDrawerOpen(true)}
      />

      <main className="flex-1">
        {/* 1. Harvest Fresh Hero Section */}
        <HeroSection />

        {/* 2. Shop by Category (Dynamic Aisle Cards) */}
        <CategorySection
          selectedCategory={selectedCategory}
          onSelectCategory={(slug) => setSelectedCategory(slug)}
          categories={categories}
          loading={loading}
        />

        {/* 3. Browse All Products (Filtered & Searchable Grid with Zero Prices) */}
        <ProductCatalogue
          products={products}
          categories={categories}
          loading={loading}
          error={dbError}
          selectedCategory={selectedCategory}
          onSelectCategory={(slug) => setSelectedCategory(slug)}
          onQuickView={handleOpenQuickView}
          onAddToList={handleAddToList}
          enquiryListIds={enquiryListIds}
        />

        {/* 4. How to Order (3-Step WhatsApp Guide) */}
        <HowToOrder />

        {/* 5. Why Choose Us (Harvest Values) */}
        <WhyChooseUs />

        {/* 6. About the Store (Salempur Location Story) */}
        <AboutSection />

        {/* 7. Contact & Store Location (Near Sabji Mandi, Salempur) */}
        <ContactSection />
      </main>

      {/* Footer with Subtle Credit to Rynostar Technologies */}
      <Footer
        onSelectCategory={(slug) => setSelectedCategory(slug)}
        categories={categories}
      />

      {/* Floating WhatsApp Quick Contact Button */}
      <FloatingWhatsApp />

      {/* Product Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        initialVariant={quickViewVariant}
        isOpen={!!quickViewProduct}
        onClose={handleCloseQuickView}
        onAddToList={handleAddToList}
        isInList={quickViewProduct ? enquiryListIds.has(quickViewProduct.id) : false}
      />

      {/* Grocery Enquiry List Slide-over Drawer (Parchi Mode) */}
      <EnquiryListDrawer
        isOpen={isEnquiryDrawerOpen}
        onClose={() => setIsEnquiryDrawerOpen(false)}
        items={enquiryList}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearList={handleClearList}
      />
    </div>
  );
};
