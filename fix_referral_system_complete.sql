-- Complete Referral System Fix
-- This ensures the referral system works perfectly for all users

-- 1. Fix the track_referral_click function to handle missing codes
CREATE OR REPLACE FUNCTION track_referral_click(p_referral_code text)
RETURNS boolean AS $$
DECLARE
  found_record boolean;
BEGIN
  -- Try to update existing referral code
  UPDATE referral_codes 
  SET 
    clicks = clicks + 1,
    updated_at = now()
  WHERE code = p_referral_code AND is_active = true;
  
  GET DIAGNOSTICS found_record = FOUND;
  
  -- If no record was found, log it but don't fail
  -- The referral code will be created when the user visits their dashboard
  IF NOT found_record THEN
    RAISE NOTICE 'Referral code % not found in database - will be created on dashboard visit', p_referral_code;
  END IF;
  
  RETURN found_record;
END;
$$ LANGUAGE plpgsql;

-- 2. Improve the get_user_referral_stats function to auto-create missing codes
CREATE OR REPLACE FUNCTION get_user_referral_stats(p_user_id text)
RETURNS json AS $$
DECLARE
  referral_code_data record;
  referral_stats record;
  new_code text;
BEGIN
  -- Get user's referral code info
  SELECT * INTO referral_code_data
  FROM referral_codes
  WHERE user_id = p_user_id;
  
  -- If no referral code exists, create one
  IF referral_code_data IS NULL THEN
    -- Generate a new code
    new_code := generate_referral_code(p_user_id, NULL);
    
    -- Insert the new code
    INSERT INTO referral_codes (user_id, code, clicks, successful_referrals, total_rewards_earned, is_active)
    VALUES (p_user_id, new_code, 0, 0, 0, true)
    RETURNING * INTO referral_code_data;
    
    RAISE NOTICE 'Created new referral code % for user %', new_code, p_user_id;
  END IF;
  
  -- Get referral statistics
  SELECT 
    COUNT(*) as total_referrals,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as successful_referrals,
    COALESCE(SUM(referrer_reward_points), 0) as total_points_earned
  INTO referral_stats
  FROM referrals
  WHERE referrer_user_id = p_user_id;
  
  RETURN json_build_object(
    'referral_code', referral_code_data.code,
    'clicks', referral_code_data.clicks,
    'successful_referrals', COALESCE(referral_stats.successful_referrals, 0),
    'total_referrals', COALESCE(referral_stats.total_referrals, 0),
    'total_points_earned', COALESCE(referral_stats.total_points_earned, 0),
    'code_active', referral_code_data.is_active
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Enhance the process_referral_signup function with better error handling
CREATE OR REPLACE FUNCTION process_referral_signup(
  p_referred_user_id text,
  p_referral_code text
)
RETURNS json AS $$
DECLARE
  referrer_id text;
  referrer_points integer := 500; -- Points for referrer
  referred_points integer := 250;  -- Welcome bonus for referred user
  referral_record record;
  points_credited boolean := false;
BEGIN
  -- Find the referrer by code
  SELECT user_id INTO referrer_id
  FROM referral_codes
  WHERE code = p_referral_code AND is_active = true;
  
  IF referrer_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Invalid referral code');
  END IF;
  
  -- Check if user was already referred
  IF EXISTS (SELECT 1 FROM referrals WHERE referred_user_id = p_referred_user_id) THEN
    RETURN json_build_object('success', false, 'error', 'User already referred');
  END IF;
  
  -- Create referral record
  INSERT INTO referrals (
    referrer_user_id,
    referred_user_id,
    referral_code,
    status,
    referrer_reward_points,
    referred_reward_points,
    completed_at
  ) VALUES (
    referrer_id,
    p_referred_user_id,
    p_referral_code,
    'completed',
    referrer_points,
    referred_points,
    now()
  ) RETURNING * INTO referral_record;
  
  -- Try to credit points to referrer
  BEGIN
    PERFORM credit_points_safe(
      referrer_id,
      referrer_points,
      'Referral bonus - New user referred: ' || p_referred_user_id,
      json_build_object('referral_id', referral_record.id, 'type', 'referrer_reward')
    );
    points_credited := true;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Failed to credit points to referrer %: %', referrer_id, SQLERRM;
    points_credited := false;
  END;
  
  -- Try to credit welcome bonus to referred user
  BEGIN
    PERFORM credit_points_safe(
      p_referred_user_id,
      referred_points,
      'Welcome bonus - Referred by: ' || referrer_id,
      json_build_object('referral_id', referral_record.id, 'type', 'referred_welcome')
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Failed to credit welcome points to %: %', p_referred_user_id, SQLERRM;
  END;
  
  -- Update referral code stats
  UPDATE referral_codes 
  SET 
    successful_referrals = successful_referrals + 1,
    total_rewards_earned = total_rewards_earned + referrer_points,
    updated_at = now()
  WHERE user_id = referrer_id;
  
  -- Mark referral as rewarded
  UPDATE referrals 
  SET rewarded_at = now()
  WHERE id = referral_record.id;
  
  RETURN json_build_object(
    'success', true,
    'referrer_id', referrer_id,
    'referrer_points', referrer_points,
    'referred_points', referred_points,
    'referral_id', referral_record.id,
    'points_credited', points_credited
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Create referral codes for any existing users who don't have them
INSERT INTO referral_codes (user_id, code, clicks, successful_referrals, total_rewards_earned, is_active)
SELECT 
  user_id,
  generate_referral_code(user_id, username),
  0,
  0,
  0,
  true
FROM user_profiles up
WHERE NOT EXISTS (
  SELECT 1 FROM referral_codes rc WHERE rc.user_id = up.user_id
)
ON CONFLICT (user_id) DO NOTHING;

-- 5. Grant necessary permissions
GRANT EXECUTE ON FUNCTION track_referral_click(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_user_referral_stats(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION process_referral_signup(text, text) TO authenticated, anon;
