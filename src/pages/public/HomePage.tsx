import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Navbar } from "../../components/common/Navbar";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { HeroSection } from "../../components/home/HeroSection";
import { TrustStrip } from "../../components/home/TrustStrip";
import { CategorySection } from "../../components/home/CategorySection";
import { EverydayFavouritesSection } from "../../components/home/EverydayFavouritesSection";
import { CuratedCollectionsSection } from "../../components/home/CuratedCollectionsSection";
import { ProductCatalogue } from "../../components/products/ProductCatalogue";
import { HowToOrder } from "../../components/home/HowToOrder";
import { WhyChooseUs } from "../../components/home/WhyChooseUs";
import { AboutSection } from "../../components/home/AboutSection";
import { ContactSection } from "../../components/home/ContactSection";
import { Footer } from "../../components/common/Footer";
import { ProductQuickViewModal } from "../../components/products/ProductQuickViewModal";
import { CartDrawer } from "../../components/products/CartDrawer";
import { FloatingWhatsApp } from "../../components/common/FloatingWhatsApp";

import { getPublicProducts } from "../../services/productService";
import { getPublicCategories } from "../../services/categoryService";
import { isSupabaseConfigured } from "../../lib/supabase";
import { Product, Category, CartItem } from "../../types";
import { Check, ShoppingCart, Database, X } from "lucide-react";

const CART_STORAGE_KEY = "sunil_kirana_cart";
const LEGACY_STORAGE_KEY = "sunil_kirana_enquiry_list";

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewVariant, setQuickViewVariant] = useState<string>("");
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const catalogueSearchRef = useRef<HTMLInputElement | null>(null);

  // Load persisted cart; seamlessly migrate legacy saved list if present
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        return JSON.parse(savedCart);
      }
      const legacySaved = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacySaved) {
        const parsed = JSON.parse(legacySaved);
        if (Array.isArray(parsed)) {
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(parsed));
          localStorage.removeItem(LEGACY_STORAGE_KEY);
          return parsed;
        }
      }
      return [];
    } catch {
      return [];
    }
  });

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
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error("Failed to save cart items", e);
    }
  }, [cartItems]);

  const fetchCatalogData = useCallback(async () => {
    setLoading(true);
    setDbError(null);

    if (!isSupabaseConfigured()) {
      setDbError(
        "Supabase database connection is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local file."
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
  }, []);

  useEffect(() => {
    fetchCatalogData();
  }, [fetchCatalogData]);

  const cartProductIds = useMemo(() => {
    return new Set(cartItems.map((item) => item.productId));
  }, [cartItems]);

  const totalCartItems = useMemo(() => {
    return cartItems.reduce((acc, curr) => acc + curr.quantity, 0);
  }, [cartItems]);

  const handleAddToCart = (product: Product, variant: string) => {
    const packSize = variant || product.packSize;

    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.packSize === packSize
      );

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + 1,
        };
        return updated;
      }

      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          brand: product.brand,
          packSize,
          quantity: 1,
          image: product.image,
          category: product.category,
        },
      ];
    });

    setToastMessage(`Added "${product.name}" (${packSize}) to your cart`);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleUpdateQuantity = (productId: string, packSize: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.packSize === packSize) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (productId: string, packSize: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.packSize === packSize))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleOpenQuickView = (product: Product, selectedVariant: string) => {
    setQuickViewProduct(product);
    setQuickViewVariant(selectedVariant);
  };

  const handleCloseQuickView = () => {
    setQuickViewProduct(null);
    setQuickViewVariant("");
  };

  const scrollToCatalogueAndFocusSearch = () => {
    const el = document.getElementById("products");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      window.setTimeout(() => {
        catalogueSearchRef.current?.focus({ preventScroll: true });
      }, 300);
    }
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-cream-100 text-charcoal-900 selection:bg-forest-800 selection:text-white font-sans">
      {/* Compact Dismissible Cart Notification */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          aria-label="Notifications"
          className="fixed bottom-20 left-4 right-4 md:bottom-6 md:left-6 md:right-auto md:max-w-sm z-50 bg-charcoal-900 text-white px-3.5 py-2.5 rounded-xl shadow-soft-lg flex items-center justify-between gap-2.5 border border-forest-800 text-xs sm:text-sm animate-fade-soft"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-5 h-5 rounded-full bg-forest-500/20 text-forest-400 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </span>
            <span className="font-medium text-cream-100 truncate">{toastMessage}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="font-semibold text-mango-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap px-1.5 py-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-mango-400"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>View Cart</span>
            </button>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="p-1 rounded-lg text-cream-200/80 hover:text-white hover:bg-forest-800 transition-colors"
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
          className="bg-charcoal-900 text-cream-100 px-4 py-2.5 text-xs border-b border-forest-800"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Database className="w-4 h-4 text-mango-400 shrink-0" />
              <span className="truncate">
                <strong>Database Notice:</strong> {dbError}
              </span>
            </div>
            <a
              href="/admin/login"
              className="text-mango-400 hover:text-mango-300 font-semibold underline whitespace-nowrap shrink-0"
            >
              Admin Portal &rarr;
            </a>
          </div>
        </aside>
      )}

      {/* 1. Announcement Bar & Navigation Header */}
      <Navbar
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={scrollToCatalogueAndFocusSearch}
      />

      <main className="flex-1">
        {/* 2. Premium Hero Section */}
        <HeroSection />

        {/* 3. Store Trust Indicators */}
        <TrustStrip />

        {/* 4. Shop by Category */}
        <CategorySection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          categories={categories}
          loading={loading}
        />

        {/* 5. Everyday Favourites (Real Featured Products) */}
        <EverydayFavouritesSection
          products={products}
          loading={loading}
          onQuickView={handleOpenQuickView}
          onAddToCart={handleAddToCart}
          cartProductIds={cartProductIds}
        />

        {/* 6. Curated Grocery Collections (Derived from Live Categories) */}
        <CuratedCollectionsSection
          categories={categories}
          products={products}
          onSelectCategory={setSelectedCategory}
        />

        {/* 7. Complete Product Catalogue */}
        <ProductCatalogue
          products={products}
          categories={categories}
          loading={loading}
          error={dbError}
          onRetry={fetchCatalogData}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickView={handleOpenQuickView}
          onAddToCart={handleAddToCart}
          cartProductIds={cartProductIds}
          searchInputRef={catalogueSearchRef}
        />

        {/* 8. How to Order */}
        <HowToOrder />

        {/* 9. Why Choose Us */}
        <WhyChooseUs />

        {/* 10. About the Store */}
        <AboutSection />

        {/* 11. Contact & Store Location */}
        <ContactSection />
      </main>

      {/* 12. Professional Footer */}
      <Footer onSelectCategory={setSelectedCategory} categories={categories} />

      {/* Mobile App-Inspired Bottom Navigation */}
      <MobileBottomNav
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onFocusSearch={scrollToCatalogueAndFocusSearch}
      />

      {/* Floating WhatsApp Widget */}
      <FloatingWhatsApp />

      {/* Product Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        initialVariant={quickViewVariant}
        isOpen={!!quickViewProduct}
        onClose={handleCloseQuickView}
        onAddToCart={handleAddToCart}
        isInCart={quickViewProduct ? cartProductIds.has(quickViewProduct.id) : false}
      />

      {/* Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
};
