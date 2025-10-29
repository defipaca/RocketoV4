#!/usr/bin/env node

/**
 * Test quest creation flow to see which wallet is being debited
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

async function testQuestCreationFlow() {
  console.log('🧪 Testing quest creation flow\n');

  try {
    const userId = 'user_32gWcvP3kuGP1inAroDlGQUAigY';

    // Step 1: Get current wallet balances
    console.log('📊 Step 1: Get current wallet balances');
    
    // Owner wallet
    const { data: ownerWallet, error: ownerError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (ownerError) {
      console.log('❌ Error fetching owner wallet:', ownerError);
      return;
    }
    
    console.log('✅ Owner wallet:', {
      points: ownerWallet.points,
      lifetime_points: ownerWallet.lifetime_points
    });

    // Startup wallet
    const { data: startupProfile } = await supabase
      .from('startup_profiles')
      .select('id')
      .eq('owner_user_id', userId)
      .single();
    
    if (!startupProfile) {
      console.log('❌ No startup profile found');
      return;
    }

    const { data: startupWallet, error: startupError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    if (startupError) {
      console.log('❌ Error fetching startup wallet:', startupError);
      return;
    }
    
    console.log('✅ Startup wallet:', {
      points: startupWallet.points,
      lifetime_points: startupWallet.lifetime_points
    });

    // Step 2: Create a test quest
    console.log('\n📊 Step 2: Create a test quest');
    
    const { data: campaign, error: campaignError } = await supabase
      .from('campaigns')
      .insert({
        startup_id: startupProfile.id,
        title: 'Test Quest Creation Flow',
        summary: 'Testing which wallet gets debited',
        details_md: 'This is a test quest to check wallet debiting',
        budget_points: 5,
        status: 'draft',
        distribution_method: 'fcfs',
        custom_reward_title: 'Test Reward',
        custom_reward_description: 'Test reward description',
        collect_emails: false,
      })
      .select()
      .single();

    if (campaignError) {
      console.log('❌ Error creating campaign:', campaignError);
      return;
    }

    console.log('✅ Campaign created:', campaign.id);

    // Step 3: Check wallet balances after quest creation
    console.log('\n📊 Step 3: Check wallet balances after quest creation');
    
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
    const { data: startupWalletAfter, error: startupErrorAfter } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('✅ Startup wallet after:', {
      points: startupWalletAfter.points,
      lifetime_points: startupWalletAfter.lifetime_points,
      change: startupWalletAfter.points - startupWallet.points
    });

    // Step 4: Check recent transactions
    console.log('\n📊 Step 4: Check recent transactions');
    
    const { data: recentTransactions, error: transError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .like('description', '%Test Quest Creation Flow%')
      .order('created_at', { ascending: false })
      .limit(1);
    
    if (transError) {
      console.log('❌ Error fetching transactions:', transError);
    } else {
      console.log('✅ Recent transactions:', recentTransactions);
    }

    // Step 5: Clean up - delete the test campaign
    console.log('\n📊 Step 5: Clean up');
    const { error: deleteError } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', campaign.id);
    
    if (deleteError) {
      console.log('❌ Error deleting test campaign:', deleteError);
    } else {
      console.log('✅ Test campaign deleted');
    }

    // Step 6: Conclusion
    console.log('\n📊 Step 6: Conclusion');
    const ownerChange = ownerWalletAfter.points - ownerWallet.points;
    const startupChange = startupWalletAfter.points - startupWallet.points;
    
    if (ownerChange < 0) {
      console.log('❌ Quest creation debited from OWNER wallet (WRONG!)');
    } else if (startupChange < 0) {
      console.log('✅ Quest creation debited from STARTUP wallet (CORRECT!)');
    } else {
      console.log('❓ No points were debited (unexpected)');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testQuestCreationFlow();
