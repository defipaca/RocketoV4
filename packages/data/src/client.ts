import { env } from "@rocketo/config";
import { createClient } from "@supabase/supabase-js";
// Create a mock client that returns empty data for missing configurations
const createMockClient = () => {
  const createQueryBuilder = (data: any = null, error: any = null) => {
    const builder = {
      eq: () => builder,
      order: () => builder,
      limit: () => builder,
      range: () => builder,
      or: () => builder,
      select: () => builder,
      single: () => Promise.resolve({ data, error }),
    };
    return Object.assign(Promise.resolve({ data, error }), builder);
  };

  return {
    from: () => ({
      select: () => createQueryBuilder([]),
      insert: () => ({ select: () => createQueryBuilder(null) }),
      update: () =>
        createQueryBuilder(null, { message: "Database not configured" }),
      delete: () =>
        createQueryBuilder(null, { message: "Database not configured" }),
    }),
    rpc: () =>
      Promise.resolve({
        data: null,
        error: { message: "Database not configured" },
      }),
    auth: {
      signUp: () =>
        Promise.resolve({
          data: null,
          error: { message: "Auth not configured" },
        }),
      signIn: () =>
        Promise.resolve({
          data: null,
          error: { message: "Auth not configured" },
        }),
      signOut: () => Promise.resolve({ error: null }),
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
    },
    storage: {
      from: () => ({
        upload: () =>
          Promise.resolve({
            data: null,
            error: { message: "Storage not configured" },
          }),
        download: () =>
          Promise.resolve({
            data: null,
            error: { message: "Storage not configured" },
          }),
      }),
    },
    channel: () => ({
      on: () => ({ subscribe: () => {} }),
      subscribe: () => {},
      unsubscribe: () => {},
    }),
  };
};

// Check if Supabase is properly configured and accessible
const isSupabaseConfigured = () => {
  return (
    env.SUPABASE_URL &&
    env.SUPABASE_ANON_KEY &&
    env.SUPABASE_URL.startsWith("https://") &&
    env.SUPABASE_ANON_KEY.startsWith("eyJ")
  );
};

// Export the configuration check function
export { isSupabaseConfigured };

// Export the supabase client (mock or real)
export const supabase = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!);

// Create a service role client that bypasses RLS
export const createServiceRoleClient = () => {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn("⚠️ SUPABASE_SERVICE_ROLE_KEY not found, using regular client");
    return supabase;
  }
  
  console.log("🔧 Creating service role client (bypasses RLS)");
  return createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

// Create a function to get authenticated supabase client with Clerk user ID
export const createAuthenticatedSupabaseClient = (clerkUserId: string) => {
  console.log("🔧 Creating authenticated Supabase client for user:", clerkUserId);
  
  const client = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!, {
    global: {
      headers: {
        "x-clerk-user-id": clerkUserId,
      },
    },
  });

  return client;
};
