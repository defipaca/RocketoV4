#!/usr/bin/env node

/**
 * Test debitPoints function directly to see if it works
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

async function testDebitPointsDirect() {
  console.log('🧪 Testing debitPoints function directly\n');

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
    
    // Startup wallet
    const { data: startupWallet, error: startupWalletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    console.log('✅ Startup wallet before:', {
      points: startupWallet.points,
      lifetime_points: startupWallet.lifetime_points
    });

    // Step 3: Test debitPoints function directly
    console.log('\n📊 Step 3: Test debitPoints function directly');
    
    // Call the debitPoints RPC function directly
    const { data: debitResult, error: debitError } = await supabase.rpc('debit_points_safe', {
      p_user_id: startupProfile.id,
      p_points: 10,
      p_description: 'Test direct debit'
    });

    if (debitError) {
      console.log('❌ Error calling debit_points_safe:', debitError);
      return;
    }

    console.log('✅ debit_points_safe result:', debitResult);

    // Step 4: Check wallet balances after debit
    console.log('\n📊 Step 4: Check wallet balances after debit');
    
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
      .like('description', '%Test direct debit%')
      .order('created_at', { ascending: false })
      .limit(1);
    
    if (transError) {
      console.log('❌ Error fetching transactions:', transError);
    } else {
      console.log('✅ Recent transactions:', recentTransactions);
    }

    // Step 6: Conclusion
    console.log('\n📊 Step 6: Conclusion');
    const startupChange = startupWalletAfter.points - startupWallet.points;
    
    if (startupChange < 0) {
      console.log('✅ debitPoints function works correctly!');
    } else {
      console.log('❌ debitPoints function did not work');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testDebitPointsDirect();
