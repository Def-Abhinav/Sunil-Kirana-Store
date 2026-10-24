import React, { useState, useEffect, useMemo } from "react";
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
import { Check, ClipboardList, AlertCircle, Database } from "lucide-react";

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
          "Supabase database connection is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable live database browsing."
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

    // Show toast
    setToastMessage(`Added "${product.name}" (${packSize}) to your Grocery List`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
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
    <div className="min-h-screen flex flex-col bg-cream-100 text-charcoal-900 selection:bg-forest-800 selection:text-cream-100 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <aside
          aria-label="Notifications"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-forest-950 text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-3 border border-forest-800 text-xs sm:text-sm animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <div className="w-5 h-5 rounded-full bg-fresh/20 text-fresh flex items-center justify-center flex-shrink-0">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="font-medium text-cream-100">{toastMessage}</span>
          <button
            onClick={() => setIsEnquiryDrawerOpen(true)}
            className="ml-2 font-bold text-mango-300 hover:text-mango-200 underline flex items-center gap-1"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>View List</span>
          </button>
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
                <strong>Database Setup Notice:</strong> Supabase credentials are not configured in <code className="bg-forest-900 px-1 py-0.5 rounded font-mono text-[11px]">.env</code>.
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
