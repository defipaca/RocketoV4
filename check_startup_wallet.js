#!/usr/bin/env node

/**
 * Check if startup has its own wallet or uses owner's wallet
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

async function checkStartupWallet() {
  console.log('🔍 Checking startup wallet system\n');

  try {
    const userId = 'user_32gWcvP3kuGP1inAroDlGQUAigY';

    // Step 1: Get user's startup profile
    console.log('📊 Step 1: Get user startup profile');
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

    // Step 2: Check if startup has its own wallet
    console.log('\n📊 Step 2: Check if startup has its own wallet');
    const { data: startupWallet, error: startupWalletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', startupProfile.id)
      .single();
    
    if (startupWalletError) {
      console.log('❌ Startup wallet not found:', startupWalletError.message);
    } else {
      console.log('✅ Startup wallet found:', startupWallet);
    }

    // Step 3: Check owner's wallet
    console.log('\n📊 Step 3: Check owner wallet');
    const { data: ownerWallet, error: ownerWalletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (ownerWalletError) {
      console.log('❌ Owner wallet not found:', ownerWalletError);
      return;
    }
    
    console.log('✅ Owner wallet:', ownerWallet);

    // Step 4: Check recent quest creation transactions
    console.log('\n📊 Step 4: Check recent quest creation transactions');
    const { data: questTransactions, error: questError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .like('description', '%Quest creation%')
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (questError) {
      console.log('❌ Error fetching quest transactions:', questError);
      return;
    }
    
    console.log('✅ Recent quest creation transactions:');
    questTransactions?.forEach((t, index) => {
      console.log(`  ${index + 1}. ${t.type} ${t.points} points: ${t.description}`);
    });

    // Step 5: Check recent task completion transactions
    console.log('\n📊 Step 5: Check recent task completion transactions');
    const { data: taskTransactions, error: taskError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .like('description', '%Task completion%')
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (taskError) {
      console.log('❌ Error fetching task transactions:', taskError);
      return;
    }
    
    console.log('✅ Recent task completion transactions:');
    taskTransactions?.forEach((t, index) => {
      console.log(`  ${index + 1}. ${t.type} ${t.points} points: ${t.description}`);
    });

    // Step 6: Conclusion
    console.log('\n📊 Step 6: Conclusion');
    console.log('🔧 SOLUTION:');
    if (!startupWallet) {
      console.log('❌ Startup does NOT have its own wallet');
      console.log('✅ Quest creation correctly debits from owner wallet');
      console.log('❌ Task completion incorrectly tries to debit from startup wallet (which doesn\'t exist)');
      console.log('🔧 FIX: Change task completion to debit from owner wallet instead of startup wallet');
    } else {
      console.log('✅ Startup has its own wallet');
      console.log('🔧 Both quest creation and task completion should use startup wallet');
    }

  } catch (error) {
    console.error('❌ Check failed:', error);
  }
}

// Run the check
checkStartupWallet();
