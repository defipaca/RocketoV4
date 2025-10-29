#!/usr/bin/env node

/**
 * Test quest creation by simulating the frontend flow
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

async function testFrontendQuestCreation() {
  console.log('🧪 Testing frontend quest creation flow\n');

  try {
    const userId = 'user_32gWcvP3kuGP1inAroDlGQUAigY';

    // Step 1: Get startup profile (simulating frontend)
    console.log('📊 Step 1: Get startup profile');
    const { data: startupProfile, error: startupError } = await supabase
      .from('startup_profiles')
      .select('*')
      .eq('owner_user_id', userId)
      .single();
    
    if (startupError) {
      console.log('❌ Error fetching startup profile:', startupError);
      return;
    }
    
    console.log('✅ Startup profile:', {
      id: startupProfile.id,
      name: startupProfile.name,
      owner_user_id: startupProfile.owner_user_id
    });

    // Step 2: Get current wallet balances
    console.log('\n📊 Step 2: Get current wallet balances');
    
    // Owner wallet
    const { data: ownerWallet, error: ownerError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    console.log('✅ Owner wallet:', {
      points: ownerWallet.points,
      lifetime_points: ownerWallet.lifetime_points
    });

    // Startup wallet
    const { data: startupWallet, error: startupWalletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('✅ Startup wallet:', {
      points: startupWallet.points,
      lifetime_points: startupWallet.lifetime_points
    });

    // Step 3: Simulate frontend quest creation (exactly like CreateCampaignPage.tsx)
    console.log('\n📊 Step 3: Simulate frontend quest creation');
    
    const questData = {
      title: 'Test Frontend Quest Creation',
      rewardType: 'points',
      rewardAmount: 10,
      maxParticipants: 5,
      distributionMethod: 'fcfs',
      verification: 'simple',
      customRewardTitle: 'Test Reward',
      customRewardDescription: 'Test reward description',
      collectEmail: false,
    };

    // Calculate budget points (exactly like frontend)
    const budgetPoints = questData.rewardAmount * questData.maxParticipants;
    console.log('📊 Calculated budget points:', budgetPoints);

    // Create campaign (exactly like frontend)
    const campaignData = {
      startup_id: startupProfile.id,
      title: questData.title,
      summary: `Test quest: ${questData.title}`,
      details_md: `Test quest details for ${questData.title}`,
      budget_points: budgetPoints,
      status: 'draft',
      distribution_method: questData.distributionMethod,
      custom_reward_title: questData.customRewardTitle,
      custom_reward_description: questData.customRewardDescription,
      collect_emails: questData.collectEmail || false,
    };

    console.log('📝 Campaign data:', campaignData);

    // Insert campaign
    const { data: campaign, error: campaignError } = await supabase
      .from('campaigns')
      .insert(campaignData)
      .select()
      .single();

    if (campaignError) {
      console.log('❌ Error creating campaign:', campaignError);
      return;
    }

    console.log('✅ Campaign created:', campaign.id);

    // Step 4: Check if points were debited (this should happen in the campaigns.ts file)
    console.log('\n📊 Step 4: Check if points were debited');
    
    // Owner wallet after
    const { data: ownerWalletAfter, error: ownerErrorAfter } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    console.log('✅ Owner wallet after:', {
      points: ownerWalletAfter.points,
      lifetime_points: ownerWalletAfter.lifetime_points,
      change: ownerWalletAfter.points - ownerWallet.points
    });

    // Startup wallet after
    const { data: startupWalletAfter, error: startupWalletErrorAfter } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('✅ Startup wallet after:', {
      points: startupWalletAfter.points,
      lifetime_points: startupWalletAfter.lifetime_points,
      change: startupWalletAfter.points - startupWallet.points
    });

    // Step 5: Check recent transactions
    console.log('\n📊 Step 5: Check recent transactions');
    
    const { data: recentTransactions, error: transError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', startupProfile.id)
      .like('description', '%Test Frontend Quest Creation%')
      .order('created_at', { ascending: false })
      .limit(1);
    
    if (transError) {
      console.log('❌ Error fetching transactions:', transError);
    } else {
      console.log('✅ Recent transactions:', recentTransactions);
    }

    // Step 6: Clean up
    console.log('\n📊 Step 6: Clean up');
    const { error: deleteError } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', campaign.id);
    
    if (deleteError) {
      console.log('❌ Error deleting test campaign:', deleteError);
    } else {
      console.log('✅ Test campaign deleted');
    }

    // Step 7: Conclusion
    console.log('\n📊 Step 7: Conclusion');
    const ownerChange = ownerWalletAfter.points - ownerWallet.points;
    const startupChange = startupWalletAfter.points - startupWallet.points;
    
    if (ownerChange < 0) {
      console.log('❌ Quest creation debited from OWNER wallet (WRONG!)');
    } else if (startupChange < 0) {
      console.log('✅ Quest creation debited from STARTUP wallet (CORRECT!)');
    } else {
      console.log('❓ No points were debited (unexpected)');
      console.log('🔍 This suggests the wallet debit logic is not being called');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testFrontendQuestCreation();
