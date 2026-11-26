import { createClient } from "@supabase/supabase-js";

// Read public Vite environment variables (never use service-role/secret keys in browser code)
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const supabasePublishableKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ""
).trim();

const PLACEHOLDER_MARKERS = [
  "your-project-ref",
  "your-project-id",
  "your-anon-key",
  "your-publishable-key",
  "your_publishable_key",
  "placeholder",
];

function containsPlaceholder(value: string): boolean {
  const lower = value.toLowerCase();
  return PLACEHOLDER_MARKERS.some((marker) => lower.includes(marker));
}

/**
 * Checks whether valid non-placeholder Supabase configuration is present.
 */
export function isSupabaseConfigured(): boolean {
  if (!supabaseUrl || !supabasePublishableKey) {
    return false;
  }

  if (containsPlaceholder(supabaseUrl) || containsPlaceholder(supabasePublishableKey)) {
    return false;
  }

  return supabaseUrl.startsWith("https://") || supabaseUrl.startsWith("http://");
}

// Fallback dummy credentials to prevent module crash if .env.local still has placeholders
const safeUrl = isSupabaseConfigured() ? supabaseUrl : "https://placeholder-kirana.supabase.co";
const safeKey = isSupabaseConfigured()
  ? supabasePublishableKey
  : "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy";

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
