// Test script to verify withdrawal logic
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

const supabase = createClient(supabaseUrl, supabaseKey);

async function testWithdrawalLogic() {
  const userId = "user_32EUTIJrdHa7E2dno6buRHqehrF";
  const amountCents = 2300; // $23
  
  console.log("🔍 Testing withdrawal logic...");
  console.log("User ID:", userId);
  console.log("Amount (cents):", amountCents);
  
  try {
    // Step 1: Get user's wallet
    console.log("🔍 Step 1: Getting wallet...");
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("points, cash_cents")
      .eq("user_id", userId)
      .maybeSingle();
    
    console.log("🔍 Wallet query result:", { wallet, walletError });
    
    if (walletError) {
      console.error("❌ Wallet query failed:", walletError);
      return;
    }
    
    if (!wallet) {
      console.error("❌ Wallet not found");
      return;
    }
    
    console.log("✅ Wallet found:", wallet);
    
    // Step 2: Calculate withdrawal amount
    console.log("🔍 Step 2: Calculating withdrawal...");
    const platformFeePercent = 6;
    const platformFeeCents = Math.round((amountCents * platformFeePercent) / 100);
    const netAmountCents = amountCents - platformFeeCents;
    const requiredPoints = Math.ceil(amountCents / 100);
    
    console.log("💰 Withdrawal calculation:", {
      requestedAmount: amountCents,
      platformFee: platformFeeCents,
      netAmount: netAmountCents,
      requiredPoints: requiredPoints,
      userPoints: wallet.points
    });
    
    // Step 3: Check if user has enough points
    if (wallet.points < requiredPoints) {
      console.error("❌ Insufficient points:", {
        userPoints: wallet.points,
        requiredPoints: requiredPoints
      });
      return;
    }
    
    console.log("✅ User has sufficient points");
    
    // Step 4: Test transaction creation
    console.log("🔍 Step 4: Testing transaction creation...");
    const { data: transactionData, error: transactionError } = await supabase
      .from("transactions")
      .insert({
        user_id: userId,
        type: "debit",
        points: requiredPoints,
        description: "Test withdrawal transaction",
        metadata: {
          test: true,
          amount_cents: amountCents,
          platform_fee_cents: platformFeeCents,
          net_amount_cents: netAmountCents
        }
      })
      .select()
      .single();
    
    if (transactionError) {
      console.error("❌ Transaction creation failed:", transactionError);
    } else {
      console.log("✅ Transaction created successfully:", transactionData);
      
      // Clean up test transaction
      await supabase.from("transactions").delete().eq("id", transactionData.id);
      console.log("🧹 Test transaction cleaned up");
    }
    
    // Step 5: Test wallet update
    console.log("🔍 Step 5: Testing wallet update...");
    const { data: updatedWallet, error: updateError } = await supabase
      .from("wallets")
      .update({
        points: wallet.points - requiredPoints,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", userId)
      .select()
      .single();
    
    if (updateError) {
      console.error("❌ Wallet update failed:", updateError);
    } else {
      console.log("✅ Wallet update successful:", updatedWallet);
      
      // Restore original points
      await supabase
        .from("wallets")
        .update({
          points: wallet.points,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", userId);
      console.log("🧹 Wallet points restored");
    }
    
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

testWithdrawalLogic();
