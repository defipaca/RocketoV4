#!/usr/bin/env node

/**
 * Debug why Available Points (50) != Total Earned (430)
 * There should be a 380 point difference, but let's verify the math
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

async function debugPointsDiscrepancy() {
  console.log('🔍 Debugging points discrepancy: Available (50) vs Total Earned (430)\n');

  try {
    const userId = 'user_32gWcvP3kuGP1inAroDlGQUAigY';

    // Step 1: Get current wallet
    console.log('📊 Step 1: Current wallet status');
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (walletError) {
      console.log('❌ Error fetching wallet:', walletError);
      return;
    }
    
    console.log('✅ Current wallet:', {
      available_points: wallet.points,
      lifetime_points: wallet.lifetime_points,
      difference: wallet.lifetime_points - wallet.points
    });

    // Step 2: Get all transactions and calculate manually
    console.log('\n📊 Step 2: Calculate points from all transactions');
    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    
    if (transactionsError) {
      console.log('❌ Error fetching transactions:', transactionsError);
      return;
    }

    // Step 3: Calculate credits and debits separately
    console.log('\n📊 Step 3: Calculate credits and debits');
    let totalCredits = 0;
    let totalDebits = 0;
    let runningBalance = 0;

    console.log('📈 Transaction history (chronological):');
    transactions?.forEach((t, index) => {
      if (t.type === 'credit') {
        totalCredits += t.points;
        runningBalance += t.points;
        console.log(`  ${index + 1}. +${t.points} (${t.description}) → Balance: ${runningBalance}`);
      } else if (t.type === 'debit') {
        totalDebits += t.points;
        runningBalance -= t.points;
        console.log(`  ${index + 1}. -${t.points} (${t.description}) → Balance: ${runningBalance}`);
      }
    });

    console.log('\n📊 Step 4: Summary calculations');
    console.log(`Total Credits: ${totalCredits}`);
    console.log(`Total Debits: ${totalDebits}`);
    console.log(`Net Balance: ${totalCredits - totalDebits}`);
    console.log(`Current Available: ${wallet.points}`);
    console.log(`Lifetime Points: ${wallet.lifetime_points}`);

    // Step 4: Check for discrepancies
    console.log('\n📊 Step 5: Check for discrepancies');
    const expectedBalance = totalCredits - totalDebits;
    const actualBalance = wallet.points;
    const lifetimePoints = wallet.lifetime_points;

    console.log(`Expected balance: ${expectedBalance}`);
    console.log(`Actual balance: ${actualBalance}`);
    console.log(`Lifetime points: ${lifetimePoints}`);
    
    if (expectedBalance !== actualBalance) {
      console.log(`❌ BALANCE DISCREPANCY: Expected ${expectedBalance} but got ${actualBalance}`);
      console.log(`❌ Difference: ${expectedBalance - actualBalance} points missing`);
    } else {
      console.log(`✅ Balance calculation matches wallet`);
    }

    if (lifetimePoints !== totalCredits) {
      console.log(`❌ LIFETIME DISCREPANCY: Expected ${totalCredits} but got ${lifetimePoints}`);
      console.log(`❌ Difference: ${totalCredits - lifetimePoints} points missing`);
    } else {
      console.log(`✅ Lifetime points calculation matches wallet`);
    }

    // Step 5: Check if there are any transactions that shouldn't be there
    console.log('\n📊 Step 6: Check for problematic transactions');
    const questCreationDebits = transactions?.filter(t => 
      t.type === 'debit' && t.description.includes('Quest creation')
    ) || [];
    
    console.log('Quest creation debits (should NOT affect community member points):', questCreationDebits.length);
    questCreationDebits.forEach(t => {
      console.log(`  - ${t.points} points: ${t.description}`);
    });

    const taskCompletionDebits = transactions?.filter(t => 
      t.type === 'debit' && t.description.includes('Task completion')
    ) || [];
    
    console.log('Task completion debits (should NOT affect community member points):', taskCompletionDebits.length);
    taskCompletionDebits.forEach(t => {
      console.log(`  - ${t.points} points: ${t.description}`);
    });

    // Step 6: Check if the issue is with the wallet update logic
    console.log('\n📊 Step 7: Check wallet update logic');
    console.log('The issue might be:');
    console.log('1. Quest creation debits are affecting community member wallet');
    console.log('2. Task completion debits are affecting community member wallet');
    console.log('3. Wallet update logic is not properly separating startup vs community');
    
    console.log('\n🔧 SOLUTION:');
    console.log('- Quest creation should ONLY debit from startup wallet');
    console.log('- Task completion should ONLY debit from startup wallet');
    console.log('- Community member should ONLY earn points, never lose them');

  } catch (error) {
    console.error('❌ Debug failed:', error);
  }
}

// Run the debug
debugPointsDiscrepancy();
