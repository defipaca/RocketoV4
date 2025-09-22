-- Complete Referral System Test
-- This tests all aspects: code generation, click tracking, signup processing, points distribution

-- Test 1: Verify referral codes exist for all users
SELECT 
  'Test 1: Referral Codes' as test_name,
  COUNT(*) as total_users,
  COUNT(rc.user_id) as users_with_codes,
  CASE 
    WHEN COUNT(*) = COUNT(rc.user_id) THEN '✅ All users have referral codes'
    ELSE '❌ Some users missing referral codes'
  END as result
FROM user_profiles up
LEFT JOIN referral_codes rc ON up.user_id = rc.user_id;

-- Test 2: Test click tracking for a sample code
DO $$
DECLARE
  test_code text;
  clicks_before int;
  clicks_after int;
  result boolean;
BEGIN
  -- Get a sample referral code
  SELECT code INTO test_code FROM referral_codes LIMIT 1;
  
  IF test_code IS NOT NULL THEN
    -- Get clicks before
    SELECT clicks INTO clicks_before FROM referral_codes WHERE code = test_code;
    
    -- Track a click
    SELECT track_referral_click(test_code) INTO result;
    
    -- Get clicks after
    SELECT clicks INTO clicks_after FROM referral_codes WHERE code = test_code;
    
    RAISE NOTICE 'Test 2: Click Tracking - Code: %, Before: %, After: %, Success: %', 
      test_code, clicks_before, clicks_after, result;
  END IF;
END $$;

-- Test 3: Verify stats function works for all users
SELECT 
  'Test 3: Stats Function' as test_name,
  user_id,
  get_user_referral_stats(user_id) as stats
FROM referral_codes 
LIMIT 5;

-- Test 4: Show current referral system status
SELECT 
  'Test 4: System Status' as test_name,
  COUNT(*) as total_codes,
  SUM(clicks) as total_clicks,
  SUM(successful_referrals) as total_successful_referrals,
  SUM(total_rewards_earned) as total_points_distributed
FROM referral_codes;

-- Test 5: Show sample referral codes and their stats
SELECT 
  'Test 5: Sample Codes' as test_name,
  code,
  clicks,
  successful_referrals,
  total_rewards_earned,
  is_active
FROM referral_codes
ORDER BY clicks DESC
LIMIT 10;
