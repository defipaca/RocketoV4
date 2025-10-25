// Test script to check RLS status
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRLSStatus() {
  console.log("🔍 Testing RLS status...");
  
  try {
    // Test 1: Try to insert a transaction (this should fail if RLS is enabled)
    console.log("🧪 Testing transaction insertion...");
    const testUserId = "user_32EUTIJrdHa7E2dno6buRHqehrF";
    
    const { data: transactionData, error: transactionError } = await supabase
      .from("transactions")
      .insert({
        user_id: testUserId,
        type: "debit",
        points: 1,
        description: "Test transaction",
        metadata: { test: true }
      })
      .select()
      .single();
    
    if (transactionError) {
      console.error("❌ Transaction insertion failed:", transactionError);
      console.error("❌ This suggests RLS is enabled and blocking writes");
    } else {
      console.log("✅ Transaction insertion successful:", transactionData);
      
      // Clean up test data
      await supabase.from("transactions").delete().eq("id", transactionData.id);
      console.log("🧹 Test transaction cleaned up");
    }
    
    // Test 2: Try to update a wallet (this should fail if RLS is enabled)
    console.log("🧪 Testing wallet update...");
    const { data: walletData, error: walletError } = await supabase
      .from("wallets")
      .update({ updated_at: new Date().toISOString() })
      .eq("user_id", testUserId)
      .select()
      .single();
    
    if (walletError) {
      console.error("❌ Wallet update failed:", walletError);
      console.error("❌ This suggests RLS is enabled and blocking writes");
    } else {
      console.log("✅ Wallet update successful:", walletData);
    }
    
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

testRLSStatus();
