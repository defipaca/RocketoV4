// Test script to verify points allocation system is working
// This will test the complete flow from submission to points allocation

import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";
const supabase = createClient(supabaseUrl, supabaseKey);

async function testPointsAllocation() {
  console.log("🧪 Testing Points Allocation System...\n");

  const testUserId = "user_32EUTIJrdHa7E2dno6buRHqehrF";
  const testTaskId = "f7031147-2a14-4705-99d1-92a2b6bf5ae1";

  try {
    // Step 1: Check current wallet balance
    console.log("📊 Step 1: Checking current wallet balance...");
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", testUserId)
      .single();

    if (walletError && walletError.code !== "PGRST116") {
      console.error("❌ Error fetching wallet:", walletError);
      return;
    }

    const currentBalance = wallet?.points || 0;
    console.log(`💰 Current balance: ${currentBalance} points`);

    // Step 2: Test credit_points_safe function directly
    console.log("\n📊 Step 2: Testing credit_points_safe function...");
    const { error: creditError } = await supabase.rpc("credit_points_safe", {
      p_user_id: testUserId,
      p_points_amount: 50,
      p_transaction_description: "Test credit from script",
      p_transaction_metadata: {
        test: true,
        timestamp: new Date().toISOString(),
      },
      p_wallet_type: "personal", // or "startup" depending on the wallet type
    });

    if (creditError) {
      console.error("❌ credit_points_safe failed:", creditError);
    } else {
      console.log("✅ credit_points_safe function works!");
    }

    // Step 3: Check wallet balance after credit
    console.log("\n📊 Step 3: Checking wallet balance after credit...");
    const { data: updatedWallet, error: updatedWalletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", testUserId)
      .single();

    if (updatedWalletError && updatedWalletError.code !== "PGRST116") {
      console.error("❌ Error fetching updated wallet:", updatedWalletError);
    } else {
      const newBalance = updatedWallet?.points || 0;
      console.log(`💰 New balance: ${newBalance} points`);
      console.log(`📈 Points added: ${newBalance - currentBalance}`);
    }

    // Step 4: Check transactions
    console.log("\n📊 Step 4: Checking recent transactions...");
    const { data: transactions, error: transactionsError } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", testUserId)
      .order("created_at", { ascending: false })
      .limit(5);

    if (transactionsError) {
      console.error("❌ Error fetching transactions:", transactionsError);
    } else {
      console.log(`📝 Found ${transactions?.length || 0} recent transactions:`);
      transactions?.forEach((tx, index) => {
        console.log(
          `  ${index + 1}. ${tx.type} ${tx.points} points - ${tx.description}`
        );
      });
    }

    // Step 5: Test submission flow (simulate)
    console.log("\n📊 Step 5: Testing submission flow...");

    // Check if there are any approved submissions for this user/task
    const { data: submissions, error: submissionsError } = await supabase
      .from("submissions")
      .select("*")
      .eq("user_id", testUserId)
      .eq("task_id", testTaskId);

    if (submissionsError) {
      console.error("❌ Error fetching submissions:", submissionsError);
    } else {
      console.log(
        `📋 Found ${submissions?.length || 0} submissions for this user/task:`
      );
      submissions?.forEach((sub, index) => {
        console.log(
          `  ${index + 1}. Status: ${sub.status}, Created: ${sub.created_at}`
        );
      });
    }

    // Step 6: Test event emission (simulate SubmissionApproved event)
    console.log("\n📊 Step 6: Testing event emission...");
    console.log("🎯 Simulating SubmissionApproved event...");

    // This would normally be triggered by the event system
    const { error: eventCreditError } = await supabase.rpc(
      "credit_points_safe",
      {
        p_user_id: testUserId,
        p_points_amount: 25,
        p_transaction_description: "Task completion reward (simulated)",
        p_transaction_metadata: {
          submissionId: "test-submission-123",
          taskId: testTaskId,
          simulated: true,
        },
        p_wallet_type: "personal",
      }
    );

    if (eventCreditError) {
      console.error("❌ Event credit failed:", eventCreditError);
    } else {
      console.log("✅ Event credit simulation successful!");
    }

    // Step 7: Final balance check
    console.log("\n📊 Step 7: Final balance check...");
    const { data: finalWallet, error: finalWalletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", testUserId)
      .single();

    if (finalWalletError && finalWalletError.code !== "PGRST116") {
      console.error("❌ Error fetching final wallet:", finalWalletError);
    } else {
      const finalBalance = finalWallet?.points || 0;
      console.log(`💰 Final balance: ${finalBalance} points`);
      console.log(
        `📈 Total points added in this test: ${finalBalance - currentBalance}`
      );
    }

    console.log("\n✅ Points allocation system test completed!");
  } catch (error) {
    console.error("❌ Test failed with error:", error);
  }
}

// Run the test
testPointsAllocation();
