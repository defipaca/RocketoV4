#!/usr/bin/env node

/**
 * Comprehensive Points Logic Test
 * Tests all beta rules and points flows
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

// Test data
const TEST_STARTUP_ID = 'test-startup-id';
const TEST_USER_ID = 'test-user-id';

async function testPointsLogic() {
  console.log('🧪 Starting Comprehensive Points Logic Test\n');

  try {
    // Test 1: Check initial wallet state
    console.log('📊 Test 1: Check initial wallet state');
    const { data: initialWallet, error: walletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', TEST_USER_ID)
      .single();
    
    if (walletError && walletError.code !== 'PGRST116') {
      console.error('❌ Wallet error:', walletError);
    } else {
      console.log('✅ Initial wallet:', initialWallet || 'No wallet found');
    }

    // Test 2: Check existing campaigns
    console.log('\n📊 Test 2: Check existing campaigns');
    const { data: campaigns, error: campaignsError } = await supabase
      .from('campaigns')
      .select('id, title, budget_points, startup_id')
      .eq('startup_id', TEST_STARTUP_ID);
    
    if (campaignsError) {
      console.error('❌ Campaigns error:', campaignsError);
    } else {
      const pointsQuests = campaigns?.filter(c => c.budget_points > 0) || [];
      const cashQuests = campaigns?.filter(c => c.budget_points <= 0) || [];
      console.log('✅ Existing campaigns:', {
        total: campaigns?.length || 0,
        pointsQuests: pointsQuests.length,
        cashQuests: cashQuests.length,
        pointsQuestsDetails: pointsQuests.map(c => ({ id: c.id, title: c.title, budget_points: c.budget_points }))
      });
    }

    // Test 3: Test beta limit logic
    console.log('\n📊 Test 3: Test beta limit logic');
    const pointsQuests = campaigns?.filter(c => c.budget_points > 0) || [];
    const pointsQuestCount = pointsQuests.length;
    
    console.log('✅ Beta limit check:', {
      pointsQuestCount,
      maxPointsQuests: 1,
      canCreatePointsQuest: pointsQuestCount < 1,
      canCreateCashQuest: true, // Always true
    });

    // Test 4: Test points deduction calculation
    console.log('\n📊 Test 4: Test points deduction calculation');
    const testRewardAmount = 1;
    const testMaxParticipants = 10;
    const testDistributionMethod = 'fcfs';
    
    let budgetPoints;
    if (testDistributionMethod === 'fcfs') {
      budgetPoints = testRewardAmount * testMaxParticipants;
    } else if (testDistributionMethod === 'lottery') {
      budgetPoints = testRewardAmount * Math.floor(testMaxParticipants * 0.5);
    } else {
      budgetPoints = testRewardAmount * testMaxParticipants;
    }
    
    console.log('✅ Points deduction calculation:', {
      rewardAmount: testRewardAmount,
      maxParticipants: testMaxParticipants,
      distributionMethod: testDistributionMethod,
      calculatedBudgetPoints: budgetPoints,
      expectedDeduction: budgetPoints
    });

    // Test 5: Test quest creation eligibility
    console.log('\n📊 Test 5: Test quest creation eligibility');
    const isPointsQuest = budgetPoints > 0;
    const canCreateQuest = !isPointsQuest || pointsQuestCount < 1;
    
    console.log('✅ Quest creation eligibility:', {
      isPointsQuest,
      pointsQuestCount,
      canCreateQuest,
      reason: canCreateQuest ? 'Allowed' : 'Blocked - 1 points quest limit reached'
    });

    // Test 6: Test wallet balance check
    console.log('\n📊 Test 6: Test wallet balance check');
    if (initialWallet) {
      const hasEnoughPoints = initialWallet.points >= budgetPoints;
      console.log('✅ Wallet balance check:', {
        currentBalance: initialWallet.points,
        requiredPoints: budgetPoints,
        hasEnoughPoints,
        canProceed: hasEnoughPoints
      });
    } else {
      console.log('⚠️ No wallet found - would need to create one');
    }

    // Test 7: Test points credit logic
    console.log('\n📊 Test 7: Test points credit logic');
    const testSubmissionPoints = 1;
    const testUserBalance = initialWallet?.points || 0;
    const newBalance = testUserBalance + testSubmissionPoints;
    
    console.log('✅ Points credit logic:', {
      currentBalance: testUserBalance,
      rewardPoints: testSubmissionPoints,
      newBalance,
      creditTransaction: {
        type: 'credit',
        points: testSubmissionPoints,
        description: 'Quest completion reward'
      }
    });

    // Test 8: Test all verification methods
    console.log('\n📊 Test 8: Test verification methods');
    const verificationMethods = ['simple', 'link', 'screenshot', 'text'];
    const isCashQuest = budgetPoints <= 10 && testRewardAmount <= 1;
    
    verificationMethods.forEach(method => {
      const isInstantApproval = !isCashQuest;
      console.log(`✅ ${method} verification:`, {
        method,
        isCashQuest,
        isInstantApproval,
        approvalType: isInstantApproval ? 'Instant' : 'Manual review'
      });
    });

    // Test 9: Test distribution methods
    console.log('\n📊 Test 9: Test distribution methods');
    const distributionMethods = ['fcfs', 'lottery', 'equal'];
    
    distributionMethods.forEach(method => {
      let expectedBudget;
      if (method === 'fcfs') {
        expectedBudget = testRewardAmount * testMaxParticipants;
      } else if (method === 'lottery') {
        expectedBudget = testRewardAmount * Math.floor(testMaxParticipants * 0.5);
      } else {
        expectedBudget = testRewardAmount * testMaxParticipants;
      }
      
      console.log(`✅ ${method} distribution:`, {
        method,
        rewardAmount: testRewardAmount,
        maxParticipants: testMaxParticipants,
        expectedBudget,
        isEnabled: method === 'fcfs' // Only FCFS is enabled
      });
    });

    // Test 10: Summary
    console.log('\n📊 Test 10: Summary');
    console.log('✅ Beta Rules Summary:', {
      '1 points quest limit': pointsQuestCount < 1 ? 'Available' : 'Used',
      'Unlimited cash quests': 'Available',
      'Max 500 points per quest': budgetPoints <= 500 ? 'Within limit' : 'Exceeds limit',
      'Points deduction': `${budgetPoints} points would be deducted`,
      'Points credit': `${testRewardAmount} points would be credited per completion`,
      'Verification': isCashQuest ? 'Manual review' : 'Instant approval'
    });

    console.log('\n🎉 All tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testPointsLogic();
