import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { isSupabaseConfigured } from "../../lib/supabase";
import {
  Store,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
  ExternalLink,
} from "lucide-react";
import { STORE_CONFIG } from "../../config/storeConfig";

export const AdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSetupModal, setShowSetupModal] = useState(false);

  const { login, isAdmin, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in and verified as admin, redirect to /admin
  React.useEffect(() => {
    if (user && isAdmin) {
      const destination = (location.state as any)?.from?.pathname || "/admin";
      navigate(destination, { replace: true });
    }
  }, [user, isAdmin, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        const destination = (location.state as any)?.from?.pathname || "/admin";
        navigate(destination, { replace: true });
      } else {
        setErrorMessage(res.error || "Authentication failed.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-forest-800 selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        {/* Brand Logo */}
        <Link
          to="/"
          className="inline-flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-forest-600 rounded-2xl p-2"
        >
          <div className="w-14 h-14 rounded-2xl bg-forest-800 flex items-center justify-center text-white shadow-soft border border-forest-700 group-hover:scale-105 transition-transform">
            <Store className="w-7 h-7 text-mango-400" />
          </div>
        </Link>
        <h1 className="mt-3 text-2xl sm:text-3xl font-black text-forest-950 tracking-tight">
          {STORE_CONFIG.name}
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-charcoal-700">
          Secure Store Administrator Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl shadow-soft-lg border border-forest-800/15 relative">
          {/* Supabase Not Configured Callout */}
          {!configured && (
            <div className="mb-6 bg-mango-50 border border-mango-300 rounded-2xl p-4 text-xs text-charcoal-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-mango-800">
                <AlertCircle className="w-4 h-4 text-mango-600" />
                <span>Supabase Not Configured</span>
              </div>
              <p className="leading-relaxed">
                Database environment variables are missing. Add <code className="bg-white px-1 py-0.5 rounded font-mono border border-mango-200">VITE_SUPABASE_URL</code> and <code className="bg-white px-1 py-0.5 rounded font-mono border border-mango-200">VITE_SUPABASE_ANON_KEY</code> to your <code className="font-mono">.env.local</code> file.
              </p>
              <button
                type="button"
                onClick={() => setShowSetupModal(true)}
                className="font-bold text-forest-800 hover:text-forest-950 underline inline-flex items-center gap-1"
              >
                <span>View Setup Instructions</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-6 bg-tomato-50 border border-tomato-200 rounded-2xl p-4 text-xs text-tomato-600 flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-tomato-500 mt-0.5 flex-shrink-0" />
              <div className="leading-relaxed">
                <span>{errorMessage}</span>
                {errorMessage.includes("admin_users") && (
                  <button
                    type="button"
                    onClick={() => setShowSetupModal(true)}
                    className="block font-bold underline mt-1 text-tomato-700"
                  >
                    How to add this user to the admin allowlist
                  </button>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1.5"
              >
                Admin Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-forest-700">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@sunilkirana.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/50 font-medium"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-forest-700">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-cream-50/50 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-charcoal-700 hover:text-charcoal-950"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-bold text-sm shadow-soft hover:shadow-soft-lg transition-all border border-forest-700 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Verifying credentials...</span>
              ) : (
                <>
                  <span>Sign In to Admin Dashboard</span>
                  <ArrowRight className="w-4 h-4 text-mango-300" />
                </>
              )}
            </button>
          </form>

          {/* Security Assurance and Setup Link */}
          <div className="mt-6 pt-5 border-t border-forest-800/10 flex items-center justify-between text-xs text-charcoal-700 font-medium">
            <div className="flex items-center gap-1.5 text-forest-800">
              <Shield className="w-3.5 h-3.5 text-fresh" />
              <span>Allowlist Protected</span>
            </div>
            <button
              type="button"
              onClick={() => setShowSetupModal(true)}
              className="text-forest-800 hover:underline inline-flex items-center gap-1 font-bold"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>First-time setup?</span>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-xs font-bold text-forest-800 hover:text-forest-950 underline"
          >
            ← Return to Sunil Kirana Store Website
          </Link>
        </div>
      </div>

      {/* First-Time Setup Instructions Modal */}
      {showSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-soft-lg border border-forest-800/20 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-forest-800/10">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-forest-800" />
                <h2 className="text-base sm:text-lg font-black text-forest-950">
                  Setting Up Administrator Access
                </h2>
              </div>
              <button
                onClick={() => setShowSetupModal(false)}
                className="p-1 rounded-lg text-charcoal-700 hover:text-charcoal-950"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-charcoal-800 leading-relaxed">
              <p>
                In accordance with store security requirements, public self-signup is disabled. Administrator accounts are managed through trusted database allowlists.
              </p>

              <div className="bg-cream-100 p-4 rounded-2xl border border-forest-800/15 space-y-2 text-xs">
                <strong className="block text-forest-950 font-bold">
                  Step 1: Run Database Schema
                </strong>
                <p>
                  Copy the turnkey SQL file located at <code className="bg-white px-1.5 py-0.5 rounded font-mono text-[11px] border">supabase/setup_guide.sql</code> and execute it in your Supabase SQL Editor.
                </p>
              </div>

              <div className="bg-cream-100 p-4 rounded-2xl border border-forest-800/15 space-y-2 text-xs">
                <strong className="block text-forest-950 font-bold">
                  Step 2: Create Account in Supabase Auth
                </strong>
                <p>
                  In your Supabase Dashboard, go to <strong>Authentication &rarr; Users &rarr; Add User &rarr; Create User</strong>. Enter your desired email & password. Copy the created <strong>User UUID</strong>.
                </p>
              </div>

              <div className="bg-cream-100 p-4 rounded-2xl border border-forest-800/15 space-y-2 text-xs">
                <strong className="block text-forest-950 font-bold">
                  Step 3: Grant Administrator Access
                </strong>
                <p>
                  In the Supabase SQL Editor, execute:
                </p>
                <pre className="bg-forest-950 text-cream-100 p-2.5 rounded-xl text-[11px] font-mono overflow-x-auto">
{`INSERT INTO public.admin_users (user_id, email, role)
VALUES (
  'PASTE_YOUR_COPIED_UUID_HERE',
  'admin@sunilkirana.com',
  'admin'
);`}
                </pre>
              </div>
            </div>

            <div className="pt-3 border-t border-forest-800/10 flex justify-end">
              <button
                onClick={() => setShowSetupModal(false)}
                className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-xs"
              >
                Got it, Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
