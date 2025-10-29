#!/usr/bin/env node

/**
 * Debug Points Deduction Issue
 * This script will help identify why only 1 point is deducted instead of the total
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

async function debugPointsDeduction() {
  console.log('🔍 Debugging Points Deduction Issue\n');

  try {
    // Step 1: Check if debit_points_safe function exists
    console.log('📊 Step 1: Check if debit_points_safe function exists');
    const { data: functions, error: functionsError } = await supabase
      .from('information_schema.routines')
      .select('routine_name, routine_type')
      .eq('routine_name', 'debit_points_safe');
    
    if (functionsError) {
      console.log('❌ Error checking functions:', functionsError);
    } else {
      console.log('✅ Functions found:', functions);
    }

    // Step 2: Test the debit_points_safe function directly
    console.log('\n📊 Step 2: Test debit_points_safe function directly');
    const testUserId = 'test-user-debug';
    const testPoints = 5;
    
    try {
      const { error: debitError } = await supabase.rpc('debit_points_safe', {
        p_user_id: testUserId,
        p_points: testPoints,
        p_description: 'Debug test - should fail if user not found'
      });
      
      if (debitError) {
        console.log('⚠️ debit_points_safe error (expected if user not found):', debitError.message);
      } else {
        console.log('✅ debit_points_safe function works!');
      }
    } catch (error) {
      console.log('❌ debit_points_safe function error:', error.message);
    }

    // Step 3: Check recent campaigns and their budget_points
    console.log('\n📊 Step 3: Check recent campaigns and their budget_points');
    const { data: campaigns, error: campaignsError } = await supabase
      .from('campaigns')
      .select('id, title, budget_points, created_at')
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (campaignsError) {
      console.log('❌ Error fetching campaigns:', campaignsError);
    } else {
      console.log('✅ Recent campaigns:', campaigns?.map(c => ({
        title: c.title,
        budget_points: c.budget_points,
        created_at: c.created_at
      })));
    }

    // Step 4: Check recent transactions
    console.log('\n📊 Step 4: Check recent transactions');
    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('user_id, type, points, description, created_at')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (transactionsError) {
      console.log('❌ Error fetching transactions:', transactionsError);
    } else {
      console.log('✅ Recent transactions:', transactions?.map(t => ({
        type: t.type,
        points: t.points,
        description: t.description,
        created_at: t.created_at
      })));
    }

    // Step 5: Check wallets
    console.log('\n📊 Step 5: Check wallets');
    const { data: wallets, error: walletsError } = await supabase
      .from('wallets')
      .select('user_id, points, lifetime_points, updated_at')
      .order('updated_at', { ascending: false })
      .limit(5);
    
    if (walletsError) {
      console.log('❌ Error fetching wallets:', walletsError);
    } else {
      console.log('✅ Recent wallets:', wallets?.map(w => ({
        user_id: w.user_id,
        points: w.points,
        lifetime_points: w.lifetime_points,
        updated_at: w.updated_at
      })));
    }

    // Step 6: Test the exact calculation that should happen
    console.log('\n📊 Step 6: Test the exact calculation that should happen');
    const testRewardAmount = 1;
    const testMaxParticipants = 7;
    const expectedBudget = testRewardAmount * testMaxParticipants;
    
    console.log('✅ Expected calculation:', {
      rewardAmount: testRewardAmount,
      maxParticipants: testMaxParticipants,
      expectedBudget: expectedBudget,
      formula: `${testRewardAmount} * ${testMaxParticipants} = ${expectedBudget}`
    });

    console.log('\n🎯 Summary:');
    console.log('- If debit_points_safe function exists and works, the issue is in the frontend calculation');
    console.log('- If debit_points_safe function fails, the issue is in the database function');
    console.log('- Check if campaigns have the correct budget_points values');
    console.log('- Check if transactions show the correct debit amounts');

  } catch (error) {
    console.error('❌ Debug failed:', error);
  }
}

// Run the debug
debugPointsDeduction();
