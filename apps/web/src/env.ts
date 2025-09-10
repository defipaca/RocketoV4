// src/env.ts
// ⚠️ Only put PUBLIC values here (safe to expose in browser)

// Supabase (public)
export const VITE_SUPABASE_URL =
  "https://ipdeztlhknzcjjtzjpri.supabase.co";

export const VITE_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

// Clerk (publishable key is safe to expose)
export const VITE_CLERK_PUBLISHABLE_KEY =
  "pk_test_c21hcnQtYnV6emFyZC0zNC5jbGVyay5hY2NvdW50cy5kZXYk";

// Feature flags (optional)
export const VITE_FEATURE_IMPACT_PRESETS_COMING_SOON = true;
export const VITE_FEATURE_MICRO_SOCIAL_API_VERIFICATION = true;
export const VITE_FEATURE_OG_BADGE_OPEN_SIGNUP = true;
export const VITE_FEATURE_BETA_FRICTIONLESS = true;
export const VITE_FEATURE_AUTO_VERIFY_STARTUPS = true;