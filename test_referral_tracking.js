#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function testReferralTracking() {
  console.log('🧪 Testing Referral Tracking System...\n');

  // Test 1: Check if referral_codes table exists
  console.log('1️⃣ Testing referral_codes table...');
  try {
    const { data, error } = await supabase
      .from('referral_codes')
      .select('*')
      .limit(1);
    
    if (error) {
      console.error('❌ referral_codes table error:', error.message);
      return;
    }
    console.log('✅ referral_codes table exists');
  } catch (error) {
    console.error('❌ referral_codes table test failed:', error.message);
    return;
  }

  // Test 2: Check if track_referral_click function exists
  console.log('\n2️⃣ Testing track_referral_click function...');
  try {
    const { data, error } = await supabase.rpc('track_referral_click', {
      p_referral_code: 'TEST123'
    });
    
    if (error) {
      console.error('❌ track_referral_click function error:', error.message);
      console.log('   This likely means the database functions haven\'t been deployed yet');
    } else {
      console.log('✅ track_referral_click function works');
      console.log('   Result:', data);
    }
  } catch (error) {
    console.error('❌ track_referral_click function test failed:', error.message);
  }

  // Test 3: Try direct database click tracking (fallback method)
  console.log('\n3️⃣ Testing direct database click tracking...');
  try {
    // First, insert a test referral code
    const testCode = 'TESTCLICK' + Date.now();
    const { error: insertError } = await supabase
      .from('referral_codes')
      .insert({
        user_id: 'test-user-id',
        code: testCode,
        clicks: 0,
        successful_referrals: 0,
        total_rewards_earned: 0,
        is_active: true
      });

    if (insertError) {
      console.error('❌ Failed to insert test code:', insertError.message);
      return;
    }

    // Now try to update clicks
    const { error: updateError } = await supabase
      .from('referral_codes')
      .update({ clicks: 1 })
      .eq('code', testCode);

    if (updateError) {
      console.error('❌ Failed to update clicks:', updateError.message);
    } else {
      console.log('✅ Direct click tracking works');
    }

    // Clean up test data
    await supabase
      .from('referral_codes')
      .delete()
      .eq('code', testCode);

  } catch (error) {
    console.error('❌ Direct tracking test failed:', error.message);
  }

  console.log('\n🔍 Summary:');
  console.log('- If track_referral_click function failed, you need to run the referral migration');
  console.log('- If direct tracking works, the fallback system will handle clicks');
  console.log('- Check browser console when clicking referral links for detailed logs');
}

testReferralTracking().catch(console.error);
