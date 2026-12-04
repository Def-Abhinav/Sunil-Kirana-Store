import React from "react";
import { Home, Grid, Search, ShoppingCart } from "lucide-react";

interface MobileBottomNavProps {
  cartCount: number;
  onOpenCart: () => void;
  onFocusSearch: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  cartCount,
  onOpenCart,
  onFocusSearch,
}) => {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-line shadow-soft-lg"
    >
      <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
        <a
          href="#home"
          className="flex flex-col items-center justify-center gap-1 text-charcoal-700 hover:text-forest-800 active:text-forest-800 text-[11px] font-medium focus:outline-none focus-visible:text-forest-800"
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </a>

        <a
          href="#categories"
          className="flex flex-col items-center justify-center gap-1 text-charcoal-700 hover:text-forest-800 active:text-forest-800 text-[11px] font-medium focus:outline-none focus-visible:text-forest-800"
        >
          <Grid className="w-5 h-5" />
          <span>Categories</span>
        </a>

        <button
          type="button"
          onClick={onFocusSearch}
          className="flex flex-col items-center justify-center gap-1 text-charcoal-700 hover:text-forest-800 active:text-forest-800 text-[11px] font-medium focus:outline-none focus-visible:text-forest-800"
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-1 text-charcoal-700 hover:text-forest-800 active:text-forest-800 text-[11px] font-medium focus:outline-none focus-visible:text-forest-800"
          aria-label={`View Cart (${cartCount} items)`}
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-mango-400 text-charcoal-900 text-[10px] font-bold flex items-center justify-center leading-none">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>
      </div>
    </nav>
  );
};
