import React, { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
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
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { STORE_CONFIG } from "../../config/storeConfig";

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  const navItems = [
    {
      label: "Dashboard",
      to: "/admin",
      end: true,
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      label: "Products",
      to: "/admin/products",
      end: true,
      icon: <Package className="w-4 h-4 shrink-0" />,
    },
    {
      label: "Add Product",
      to: "/admin/products/new",
      end: true,
      icon: <PlusCircle className="w-4 h-4 shrink-0" />,
    },
    {
      label: "Categories",
      to: "/admin/categories",
      end: true,
      icon: <FolderTree className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col md:flex-row text-charcoal-900 font-sans">
      {/* Mobile Header Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-forest-950 text-white px-4 py-3 border-b border-forest-900 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-forest-800 flex items-center justify-center text-mango-400 border border-forest-700 shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="font-display font-bold text-sm tracking-tight block text-white truncate">
              {STORE_CONFIG.shortName}
            </span>
            <span className="text-[10px] text-mango-400 font-semibold uppercase tracking-wider block">
              Admin Portal
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="w-9 h-9 rounded-xl bg-forest-800 text-white hover:bg-forest-700 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mango-400"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex flex-col justify-end animate-fade-soft"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Admin mobile navigation"
        >
          <div
            className="bg-white rounded-t-2xl p-5 border-t border-line max-h-[85vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <span className="text-xs font-bold text-forest-800 uppercase tracking-wider">
                Admin Navigation
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-charcoal-700 hover:bg-cream-100"
                aria-label="Close navigation menu"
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
                    `flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-colors ${
                      isActive
                        ? "bg-forest-800 text-white"
                        : "bg-cream-50 text-charcoal-900 hover:bg-cream-100 border border-line"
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

            <div className="pt-3 border-t border-line space-y-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-forest-50 text-forest-800 font-semibold text-xs border border-line"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  <span>View Public Storefront</span>
                </span>
              </a>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-tomato-50 hover:bg-tomato-100 text-tomato-600 font-semibold text-xs border border-tomato-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out ({user?.email})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-forest-950 text-cream-100 border-r border-forest-900 shrink-0 min-h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Brand Header + Collapse Toggle */}
        <div
          className={`p-4 border-b border-forest-900 flex items-center ${
            sidebarCollapsed ? "justify-center" : "justify-between gap-2"
          }`}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-forest-800 flex items-center justify-center text-mango-400 border border-forest-700 shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-bold text-sm text-white truncate">
                  {STORE_CONFIG.shortName}
                </h1>
                <span className="text-[10px] font-semibold text-mango-400 uppercase tracking-wider block">
                  Admin Dashboard
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="w-9 h-9 rounded-xl bg-forest-900 hover:bg-forest-800 text-cream-100/80 hover:text-white flex items-center justify-center transition-colors border border-forest-800 shrink-0"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Items */}
        <nav aria-label="Admin sidebar navigation" className="flex-1 px-3 py-5 space-y-1.5">
          {!sidebarCollapsed && (
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-forest-300/60 block mb-2">
              Store Management
            </span>
          )}
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={sidebarCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center ${
                  sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3"
                } h-10 rounded-xl font-semibold text-xs lg:text-sm transition-colors ${
                  isActive
                    ? "bg-forest-800 text-white border border-forest-700"
                    : "text-cream-100/75 hover:bg-forest-900 hover:text-white"
                }`
              }
            >
              <span className="text-mango-400">{item.icon}</span>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}

          <div className="pt-5">
            {!sidebarCollapsed && (
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-forest-300/60 block mb-2">
                Storefront
              </span>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title={sidebarCollapsed ? "View Storefront" : undefined}
              className={`flex items-center ${
                sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3"
              } h-10 rounded-xl text-xs lg:text-sm font-medium text-cream-100/75 hover:bg-forest-900 hover:text-white transition-colors`}
            >
              <ExternalLink className="w-4 h-4 text-forest-400 shrink-0" />
              {!sidebarCollapsed && <span>View Storefront</span>}
            </a>
          </div>
        </nav>

        {/* User Profile & Logout */}
        <div className="p-3 border-t border-forest-900">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={handleLogout}
              title={`Sign out (${user?.email || "Admin"})`}
              aria-label="Sign out"
              className="w-full h-10 rounded-xl bg-forest-900 hover:bg-tomato-600/90 text-cream-100 flex items-center justify-center transition-colors border border-forest-800"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-forest-900 border border-forest-800 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center text-mango-400 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-white block truncate">
                    {user?.email || "Administrator"}
                  </span>
                  <span className="text-[10px] font-semibold text-forest-400 uppercase tracking-wider block">
                    Verified Admin
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full h-9 flex items-center justify-center gap-2 rounded-lg bg-forest-800 hover:bg-tomato-600/90 text-cream-100 text-xs font-semibold transition-colors border border-forest-700"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {!isSupabaseConfigured() && (
          <div className="bg-mango-100 border-b border-mango-300 p-4 text-charcoal-900 text-xs sm:text-sm font-medium flex items-start sm:items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-mango-700 shrink-0" />
            <span>
              <strong>Database Not Connected:</strong> Supabase credentials are missing or placeholder. Add <code className="bg-white px-1.5 py-0.5 rounded font-mono text-xs border border-mango-300">VITE_SUPABASE_URL</code> and <code className="bg-white px-1.5 py-0.5 rounded font-mono text-xs border border-mango-300">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono text-xs">.env.local</code>.
            </span>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
