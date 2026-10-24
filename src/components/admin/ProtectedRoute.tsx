import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ShieldAlert, LogOut, Store, Loader2 } from "lucide-react";
import { isSupabaseConfigured } from "../../lib/supabase";

export const ProtectedRoute: React.FC = () => {
  const { user, session, isAdmin, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-2xl bg-forest-800 flex items-center justify-center text-white shadow-soft mb-4">
          <Store className="w-8 h-8 text-mango-400 animate-pulse" />
        </div>
        <div className="flex items-center gap-2 text-forest-900 font-bold text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-forest-700" />
          <span>Verifying administrator privileges...</span>
        </div>
      </div>
    );
  }

  // If Supabase is not configured, we allow viewing setup screen or redirect to login
  if (!isSupabaseConfigured()) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Not logged in -> redirect to login
  if (!session || !user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Logged in, but NOT on admin_users allowlist
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-tomato-200 shadow-soft-lg text-center">
          <div className="w-16 h-16 rounded-full bg-tomato-50 text-tomato-500 mx-auto flex items-center justify-center mb-4 border border-tomato-200">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-forest-950">
            Access Restricted
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-700 mt-2 leading-relaxed">
            You are logged in as <strong className="text-forest-900">{user.email}</strong>, but this account is not registered in the <code className="bg-cream-100 px-1.5 py-0.5 rounded text-xs font-mono border border-forest-800/10">admin_users</code> allowlist.
          </p>
          <div className="bg-cream-50 p-4 rounded-2xl border border-forest-800/10 text-xs text-left mt-4 text-charcoal-800 space-y-1">
            <p className="font-bold text-forest-900">How to grant access:</p>
            <p className="text-[11px] text-charcoal-700 leading-normal">
              A database administrator must insert your user ID into the <code className="font-mono text-forest-800">public.admin_users</code> table in Supabase.
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <button
              onClick={() => logout()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-xs sm:text-sm transition-all shadow-soft"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out & Try Another Account</span>
            </button>
            <a
              href="/"
              className="text-xs text-forest-800 hover:underline font-semibold mt-2"
            >
              Return to Public Storefront
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
