// Test script to verify wallet API access
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

console.log("🔍 Testing Supabase connection...");
console.log("URL:", supabaseUrl);
console.log("Has Service Key:", !!process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log("Has Anon Key:", !!process.env.VITE_SUPABASE_ANON_KEY);

const supabase = createClient(supabaseUrl, supabaseKey);

async function testWalletAccess() {
  const userId = "user_32EUTIJrdHa7E2dno6buRHqehrF";
  
  console.log("🔍 Testing wallet access for user:", userId);
  
  try {
    const { data, error } = await supabase
      .from("wallets")
      .select("points, cash_cents")
      .eq("user_id", userId)
      .single();

    console.log("🔍 Wallet query result:", { data, error });
    
    if (error) {
      console.error("❌ Error:", error);
      console.error("❌ Error details:", {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
    } else {
      console.log("✅ Success! Wallet found:", data);
    }
  } catch (err) {
    console.error("❌ Exception:", err);
  }
}

testWalletAccess();
