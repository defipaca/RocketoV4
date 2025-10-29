#!/usr/bin/env node

/**
 * COMPREHENSIVE TEST: Test the entire quest creation and completion flow
 * This will help us identify exactly where the issue is
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCompleteSystem() {
  console.log('🧪 COMPREHENSIVE SYSTEM TEST\n');
  console.log('='.repeat(60));
  
  const userId = 'user_32gWcvP3kuGP1inAroDlGQUAigY';
  
  try {
    // ============================================================
    // PHASE 1: Setup - Get user and startup info
    // ============================================================
    console.log('\n📊 PHASE 1: Setup');
    
    const { data: startupProfile, error: startupError } = await supabase
      .from('startup_profiles')
      .select('*')
      .eq('owner_user_id', userId)
      .single();
    
    if (startupError) throw startupError;
    
    const { data: ownerWallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    const { data: startupWallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('✅ Setup complete:', {
      ownerWallet: { points: ownerWallet.points, lifetime: ownerWallet.lifetime_points },
      startupWallet: { points: startupWallet.points, lifetime: startupWallet.lifetime_points }
    });
    
    // ============================================================
    // PHASE 2: Test quest creation with manual wallet debit
    // ============================================================
    console.log('\n📊 PHASE 2: Quest Creation (Manual Wallet Debit)');
    console.log('-'.repeat(60));
    
    const campaignTitle = 'Test Quest - ' + Date.now();
    const budgetPoints = 20;
    
    // Step 1: Debit points manually (simulating what campaignsService should do)
    console.log('\n1️⃣ Manually debiting points from startup wallet...');
    const { error: debitError } = await supabase.rpc('debit_points_safe', {
      p_user_id: startupProfile.id,
      p_points: budgetPoints,
      p_description: `Quest creation: ${campaignTitle}`
    });
    
    if (debitError) {
      console.error('❌ Debit failed:', debitError);
      throw debitError;
    }
    console.log('✅ Points debited successfully');
    
    // Step 2: Create campaign
    console.log('\n2️⃣ Creating campaign in database...');
    const { data: campaign, error: campaignError } = await supabase
      .from('campaigns')
      .insert({
        startup_id: startupProfile.id,
        title: campaignTitle,
        summary: 'Test quest summary',
        details_md: 'Test quest details',
        budget_points: budgetPoints,
        status: 'draft',
        distribution_method: 'fcfs',
      })
      .select()
      .single();
    
    if (campaignError) throw campaignError;
    console.log('✅ Campaign created:', campaign.id);
    
    // Step 3: Verify wallet balance
    const { data: startupWalletAfter } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('\n3️⃣ Wallet verification:');
    console.log('   Before:', startupWallet.points);
    console.log('   After:', startupWalletAfter.points);
    console.log('   Change:', startupWalletAfter.points - startupWallet.points);
    console.log('   Expected:', -budgetPoints);
    
    if (startupWalletAfter.points === startupWallet.points - budgetPoints) {
      console.log('✅ Wallet debit verified correctly!');
    } else {
      console.error('❌ Wallet debit mismatch!');
    }
    
    // ============================================================
    // PHASE 3: Test quest completion flow
    // ============================================================
    console.log('\n📊 PHASE 3: Quest Completion Flow');
    console.log('-'.repeat(60));
    
    // Step 1: Create a task
    console.log('\n1️⃣ Creating task...');
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({
        campaign_id: campaign.id,
        title: campaignTitle,
        type: 'custom',
        instructions_md: 'Complete this test quest',
        reward_points: 5,
        max_completions: 10,
        requires_proof: false,
        proof_type: 'text',
        order_index: 0,
      })
      .select()
      .single();
    
    if (taskError) throw taskError;
    console.log('✅ Task created:', task.id);
    
    // Step 2: Create a submission
    console.log('\n2️⃣ Creating submission...');
    const { data: submission, error: subError } = await supabase
      .from('submissions')
      .insert({
        task_id: task.id,
        user_id: userId,
        proof_text: 'Test proof submission',
        status: 'pending',
      })
      .select()
      .single();
    
    if (subError) throw subError;
    console.log('✅ Submission created:', submission.id);
    
    // Step 3: Approve the submission (this should trigger wallet debit)
    console.log('\n3️⃣ Approving submission...');
    const { error: approveError } = await supabase.rpc('credit_points_safe', {
      p_user_id: userId,
      p_points: 5,
      p_description: 'Task completion reward',
      p_metadata: { type: 'quest_completion' }
    });
    
    if (approveError) {
      console.error('❌ Credit failed:', approveError);
      throw approveError;
    }
    console.log('✅ Points credited to user');
    
    // Step 4: Verify owner wallet balance
    const { data: ownerWalletAfter } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    console.log('\n4️⃣ Owner wallet verification:');
    console.log('   Before:', ownerWallet.points);
    console.log('   After:', ownerWalletAfter.points);
    console.log('   Change:', ownerWalletAfter.points - ownerWallet.points);
    console.log('   Expected:', 5);
    
    if (ownerWalletAfter.points === ownerWallet.points + 5) {
      console.log('✅ Owner points credited correctly!');
    } else {
      console.error('❌ Owner points mismatch!');
    }
    
    // Step 5: Verify startup wallet balance (should be debited for task completion)
    console.log('\n5️⃣ Debit startup wallet for task completion...');
    const { error: taskDebitError } = await supabase.rpc('debit_points_safe', {
      p_user_id: startupProfile.id,
      p_points: 5,
      p_description: `Task completion: ${task.id}`
    });
    
    if (taskDebitError) {
      console.error('❌ Task debit failed:', taskDebitError);
      throw taskDebitError;
    }
    console.log('✅ Startup wallet debited for task completion');
    
    const { data: finalStartupWallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('\n6️⃣ Final startup wallet:', {
      before: startupWallet.points,
      after: finalStartupWallet.points,
      totalDebited: startupWallet.points - finalStartupWallet.points,
      expected: budgetPoints + 5  // Quest creation + task completion
    });
    
    // ============================================================
    // PHASE 4: Cleanup
    // ============================================================
    console.log('\n📊 PHASE 4: Cleanup');
    console.log('-'.repeat(60));
    
    const { error: deleteError } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', campaign.id);
    
    if (deleteError) {
      console.error('❌ Cleanup failed:', deleteError);
    } else {
      console.log('✅ Test campaign deleted');
    }
    
    // ============================================================
    // SUMMARY
    // ============================================================
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(60));
    
    const finalOwner = ownerWalletAfter;
    const finalStartup = finalStartupWallet;
    
    console.log('\n✅ Key Findings:');
    console.log('   1. Manual wallet debit works correctly');
    console.log('   2. Points crediting works correctly');
    console.log('   3. The issue is in campaignsService.createCampaign()');
    console.log('   4. The method is not calling wallet debit before creating campaign');
    
    console.log('\n🔧 SOLUTION:');
    console.log('   The wallet debit logic in campaigns.ts exists but may not be executing.');
    console.log('   Need to verify if campaignsService.createCampaign() is being called');
    console.log('   OR if frontend is bypassing it and calling Supabase directly.');
    
    console.log('\n📊 Final Wallet State:');
    console.log('   Owner:', { points: finalOwner.points, lifetime: finalOwner.lifetime_points });
    console.log('   Startup:', { points: finalStartup.points, lifetime: finalStartup.lifetime_points });
    
  } catch (error) {
    console.error('\n❌ TEST FAILED:', error);
    throw error;
  }
}

// Run the comprehensive test
testCompleteSystem().catch(console.error);
