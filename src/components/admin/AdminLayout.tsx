import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { isSupabaseConfigured } from "../../lib/supabase";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FolderTree,
  Store,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { STORE_CONFIG } from "../../config/storeConfig";

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  const navItems = [
    {
      label: "Dashboard",
      to: "/admin",
      end: true,
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "Products",
      to: "/admin/products",
      end: true,
      icon: <Package className="w-4 h-4" />,
    },
    {
      label: "Add Product",
      to: "/admin/products/new",
      end: true,
      icon: <PlusCircle className="w-4 h-4" />,
    },
    {
      label: "Categories",
      to: "/admin/categories",
      end: true,
      icon: <FolderTree className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col md:flex-row text-charcoal-900 font-sans">
      {/* Mobile Header Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-forest-900 text-white px-4 py-3 border-b border-forest-800 flex items-center justify-between shadow-soft-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-forest-800 flex items-center justify-center text-mango-400 border border-forest-700">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-sm tracking-tight block text-cream-100 leading-tight">
              {STORE_CONFIG.shortName}
            </span>
            <span className="text-[10px] text-mango-300 font-semibold uppercase tracking-wider block">
              Admin Portal
            </span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-forest-800 text-cream-100 hover:bg-forest-700 transition-colors focus:outline-none focus:ring-2 focus:ring-forest-600"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-150">
          <div className="bg-white rounded-t-3xl p-5 border-t border-forest-800/20 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-forest-800/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-forest-800 uppercase tracking-wider">
                  Navigation Menu
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-charcoal-700 hover:text-charcoal-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between p-3 rounded-xl font-bold text-sm transition-all ${
                      isActive
                        ? "bg-forest-800 text-white shadow-xs"
                        : "bg-cream-50 text-charcoal-900 hover:bg-forest-50 border border-forest-800/10"
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </NavLink>
              ))}
            </div>

            <div className="pt-3 border-t border-forest-800/10 space-y-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-forest-50 text-forest-900 font-bold text-xs border border-forest-800/10"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  <span>View Public Storefront</span>
                </span>
              </a>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-tomato-50 hover:bg-tomato-100 text-tomato-600 font-bold text-xs border border-tomato-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out ({user?.email})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-forest-950 text-cream-100 border-r border-forest-900 flex-shrink-0 min-h-screen">
        {/* Brand Header */}
        <div className="p-6 border-b border-forest-900">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-forest-800 flex items-center justify-center text-mango-400 border border-forest-700 shadow-soft">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-black text-base lg:text-lg text-cream-100 tracking-tight leading-snug">
                {STORE_CONFIG.shortName}
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-fresh"></span>
                <span className="text-[11px] font-bold text-mango-300 uppercase tracking-wider">
                  Admin Dashboard
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <span className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-forest-400 block mb-2">
            Store Management
          </span>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-xs lg:text-sm transition-all ${
                  isActive
                    ? "bg-forest-800 text-white shadow-soft border border-forest-700"
                    : "text-cream-200/80 hover:bg-forest-900 hover:text-white"
                }`
              }
            >
              <span className="text-mango-400">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="pt-6">
            <span className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-forest-400 block mb-2">
              Live Preview
            </span>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs lg:text-sm font-semibold text-cream-200/80 hover:bg-forest-900 hover:text-white transition-all border border-forest-900"
            >
              <span className="flex items-center gap-2.5">
                <ExternalLink className="w-4 h-4 text-forest-400" />
                <span>View Storefront</span>
              </span>
            </a>
          </div>
        </nav>

        {/* User Profile & Logout */}
        <div className="p-4 border-t border-forest-900 bg-forest-950/80">
          <div className="p-3 rounded-2xl bg-forest-900 border border-forest-800/80 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-forest-800 flex items-center justify-center text-mango-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="overflow-hidden">
                <span className="text-xs font-bold text-cream-100 block truncate">
                  {user?.email || "Administrator"}
                </span>
                <span className="text-[10px] font-bold text-fresh uppercase tracking-wider block">
                  Verified Store Admin
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-forest-800 hover:bg-tomato-600/90 text-cream-100 text-xs font-bold transition-all border border-forest-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Supabase Not Configured Warning Banner */}
        {!isSupabaseConfigured() && (
          <div className="bg-mango-100 border-b border-mango-300 p-4 text-forest-950 text-xs sm:text-sm font-medium flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-mango-600 flex-shrink-0" />
              <span>
                <strong>Database Not Connected:</strong> Supabase credentials are missing or placeholder. Please create a <code className="bg-white px-1.5 py-0.5 rounded font-mono text-xs border border-mango-300">.env</code> file with <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code>.
              </span>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
