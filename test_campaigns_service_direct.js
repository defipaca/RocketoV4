#!/usr/bin/env node

/**
 * Test campaignsService.createCampaign() directly by importing the class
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

// Import the SupabaseCampaigns class directly
async function testCampaignsServiceDirect() {
  console.log('🧪 Testing SupabaseCampaigns.createCampaign() directly\n');

  try {
    const userId = 'user_32gWcvP3kuGP1inAroDlGQUAigY';

    // Step 1: Get startup profile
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

    // Step 3: Import and test SupabaseCampaigns directly
    console.log('\n📊 Step 3: Import and test SupabaseCampaigns directly');
    
    // Import the SupabaseCampaigns class
    const { SupabaseCampaigns } = await import('./packages/data/src/campaigns.ts');
    const campaignsService = new SupabaseCampaigns();

    const campaignInput = {
      startupId: startupProfile.id,
      title: 'Test Direct CampaignsService Quest',
      summary: 'Testing SupabaseCampaigns.createCampaign() directly',
      detailsMd: 'This is a test quest to check if SupabaseCampaigns debits points correctly',
      budgetPoints: 15,
      distributionMethod: 'fcfs',
      customRewardTitle: 'Test Reward',
      customRewardDescription: 'Test reward description',
      collectEmails: false,
    };

    console.log('📝 Campaign input:', campaignInput);

    const campaign = await campaignsService.createCampaign(campaignInput);
    console.log('✅ Campaign created:', campaign.id);

    // Step 4: Check wallet balances after quest creation
    console.log('\n📊 Step 4: Check wallet balances after quest creation');
    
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
      .like('description', '%Test Direct CampaignsService Quest%')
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
testCampaignsServiceDirect();
