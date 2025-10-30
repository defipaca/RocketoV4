// Test script to simulate complete quest completion flow
// This will test the entire process from quest submission to points allocation

import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";
const supabase = createClient(supabaseUrl, supabaseKey);

async function testQuestCompletionFlow() {
  console.log("🎮 Testing Complete Quest Completion Flow...\n");

  const testUserId = "user_32EUTIJrdHa7E2dno6buRHqehrF";
  const testTaskId = "f7031147-2a14-4705-99d1-92a2b6bf5ae1";

  try {
    // Step 1: Check initial wallet balance
    console.log("💰 Step 1: Checking initial wallet balance...");
    const { data: initialWallet, error: walletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", testUserId)
      .single();

    if (walletError && walletError.code !== "PGRST116") {
      console.error("❌ Error fetching wallet:", walletError);
      return;
    }

    const initialBalance = initialWallet?.points || 0;
    console.log(`💰 Initial balance: ${initialBalance} points`);

    // Step 2: Check task details
    console.log("\n📋 Step 2: Checking task details...");
    const { data: taskData, error: taskError } = await supabase
      .from("tasks")
      .select("*, campaigns!inner(*)")
      .eq("id", testTaskId)
      .single();

    if (taskError) {
      console.error("❌ Error fetching task:", taskError);
      return;
    }

    console.log("📝 Task details:");
    console.log(`  - Title: ${taskData.title}`);
    console.log(`  - Reward Points: ${taskData.reward_points}`);
    console.log(`  - Campaign Budget: ${taskData.campaigns?.budget_points}`);
    console.log(`  - Distribution Method: ${taskData.campaigns?.distribution_method}`);
    
    const isCashQuest = taskData.campaigns?.budget_points <= 10 && taskData.reward_points <= 1;
    console.log(`  - Is Cash Quest: ${isCashQuest}`);

    // Step 3: Check existing submissions
    console.log("\n📋 Step 3: Checking existing submissions...");
    const { data: existingSubmissions, error: submissionsError } = await supabase
      .from("submissions")
      .select("*")
      .eq("user_id", testUserId)
      .eq("task_id", testTaskId);

    if (submissionsError) {
      console.error("❌ Error fetching submissions:", submissionsError);
      return;
    }

    console.log(`📝 Found ${existingSubmissions?.length || 0} existing submissions:`);
    existingSubmissions?.forEach((sub, index) => {
      console.log(`  ${index + 1}. Status: ${sub.status}, Created: ${sub.created_at}, Reviewed: ${sub.reviewed_at || 'Not reviewed'}`);
    });

    // Step 4: Simulate quest submission (if no existing submission)
    let submissionId = null;
    if (!existingSubmissions || existingSubmissions.length === 0) {
      console.log("\n📝 Step 4: Simulating quest submission...");
      const { data: newSubmission, error: submitError } = await supabase
        .from("submissions")
        .insert({
          task_id: testTaskId,
          user_id: testUserId,
          proof_url: "https://example.com/proof",
          proof_text: "Test proof submission",
          status: "pending",
        })
        .select()
        .single();

      if (submitError) {
        console.error("❌ Error creating submission:", submitError);
        return;
      }

      submissionId = newSubmission.id;
      console.log(`✅ Created submission: ${submissionId}`);
    } else {
      submissionId = existingSubmissions[0].id;
      console.log(`📝 Using existing submission: ${submissionId}`);
    }

    // Step 5: Simulate submission approval (this should trigger points allocation)
    console.log("\n🎯 Step 5: Simulating submission approval...");
    
    // First, let's check if the submission is already approved
    const { data: currentSubmission, error: currentSubError } = await supabase
      .from("submissions")
      .select("*")
      .eq("id", submissionId)
      .single();

    if (currentSubError) {
      console.error("❌ Error fetching current submission:", currentSubError);
      return;
    }

    console.log(`📝 Current submission status: ${currentSubmission.status}`);

    if (currentSubmission.status === "approved") {
      console.log("✅ Submission already approved, checking if points were allocated...");
    } else {
      console.log("🔄 Approving submission...");
      
      // Update submission to approved status
      const { data: approvedSubmission, error: approveError } = await supabase
        .from("submissions")
        .update({
          status: "approved",
          reviewed_by: "system",
          review_note: "Auto-approved for testing",
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", submissionId)
        .select()
        .single();

      if (approveError) {
        console.error("❌ Error approving submission:", approveError);
        return;
      }

      console.log("✅ Submission approved!");
    }

    // Step 6: Simulate the event system (SubmissionApproved event)
    console.log("\n🎯 Step 6: Simulating SubmissionApproved event...");
    console.log("This is what should happen when a submission is approved...");

    // Simulate the event that should be emitted by the submission service
    const rewardPoints = taskData.reward_points;
    console.log(`🎯 Emitting SubmissionApproved event with ${rewardPoints} points...`);

    // Call the credit function directly (this is what the event handler should do)
    const { error: creditError } = await supabase.rpc("credit_points_safe", {
      p_user_id: testUserId,
      p_points: rewardPoints,
      p_description: `Quest completion reward: ${taskData.title}`,
      p_metadata: {
        submissionId: submissionId,
        taskId: testTaskId,
        questTitle: taskData.title,
        campaignId: taskData.campaign_id,
      },
    });

    if (creditError) {
      console.error("❌ Error crediting points:", creditError);
    } else {
      console.log(`✅ Successfully credited ${rewardPoints} points!`);
    }

    // Step 7: Check final wallet balance
    console.log("\n💰 Step 7: Checking final wallet balance...");
    const { data: finalWallet, error: finalWalletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", testUserId)
      .single();

    if (finalWalletError && finalWalletError.code !== "PGRST116") {
      console.error("❌ Error fetching final wallet:", finalWalletError);
    } else {
      const finalBalance = finalWallet?.points || 0;
      const pointsGained = finalBalance - initialBalance;
      console.log(`💰 Final balance: ${finalBalance} points`);
      console.log(`📈 Points gained: ${pointsGained} points`);
      
      if (pointsGained > 0) {
        console.log("✅ SUCCESS: Points were allocated!");
      } else {
        console.log("❌ ISSUE: No points were gained");
      }
    }

    // Step 8: Check recent transactions
    console.log("\n📝 Step 8: Checking recent transactions...");
    const { data: recentTransactions, error: transactionsError } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", testUserId)
      .order("created_at", { ascending: false })
      .limit(5);

    if (transactionsError) {
      console.error("❌ Error fetching transactions:", transactionsError);
    } else {
      console.log(`📝 Found ${recentTransactions?.length || 0} recent transactions:`);
      recentTransactions?.forEach((tx, index) => {
        console.log(`  ${index + 1}. ${tx.type} ${tx.points} points - ${tx.description} (${tx.created_at})`);
      });
    }

    // Step 9: Check if the submission is properly linked to the task
    console.log("\n🔗 Step 9: Verifying submission-task relationship...");
    const { data: submissionWithTask, error: subTaskError } = await supabase
      .from("submissions")
      .select("*, tasks!inner(*)")
      .eq("id", submissionId)
      .single();

    if (subTaskError) {
      console.error("❌ Error fetching submission with task:", subTaskError);
    } else {
      console.log("✅ Submission-task relationship verified:");
      console.log(`  - Submission ID: ${submissionWithTask.id}`);
      console.log(`  - Task ID: ${submissionWithTask.task_id}`);
      console.log(`  - Task Title: ${submissionWithTask.tasks.title}`);
      console.log(`  - Task Reward: ${submissionWithTask.tasks.reward_points} points`);
    }

    console.log("\n🎮 Quest completion flow test completed!");

  } catch (error) {
    console.error("❌ Test failed with error:", error);
  }
}

// Run the test
testQuestCompletionFlow();
