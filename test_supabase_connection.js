// Test Supabase connection and RLS status
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log("🔍 Testing Supabase connection...");
  
  try {
    // Test 1: Check if we can connect
    console.log("📡 Testing basic connection...");
    const { data, error } = await supabase.from('wallets').select('count').limit(1);
    
    if (error) {
      console.error("❌ Connection failed:", error);
      return;
    }
    
    console.log("✅ Connection successful");
    
    // Test 2: Check RLS status
    console.log("🔍 Checking RLS status...");
    const { data: rlsData, error: rlsError } = await supabase
      .rpc('check_rls_status', { table_name: 'wallets' });
    
    if (rlsError) {
      console.log("⚠️ Could not check RLS status (function may not exist):", rlsError.message);
    } else {
      console.log("🔍 RLS Status:", rlsData);
    }
    
    // Test 3: Try to insert a test wallet
    console.log("🧪 Testing wallet insertion...");
    const testUserId = 'test-user-' + Date.now();
    const { data: insertData, error: insertError } = await supabase
      .from('wallets')
      .insert({
        user_id: testUserId,
        points: 0,
        lifetime_points: 0,
        cash_cents: 0
      })
      .select()
      .single();
    
    if (insertError) {
      console.error("❌ Wallet insertion failed:", insertError);
      console.error("❌ Error details:", {
        message: insertError.message,
        details: insertError.details,
        hint: insertError.hint,
        code: insertError.code
      });
    } else {
      console.log("✅ Wallet insertion successful:", insertData);
      
      // Clean up test data
      await supabase.from('wallets').delete().eq('user_id', testUserId);
      console.log("🧹 Test data cleaned up");
    }
    
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

testConnection();
