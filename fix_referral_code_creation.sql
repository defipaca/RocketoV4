-- Fix: Create referral code for existing user
-- This ensures your user has a referral code in the database

-- First, let's create your referral code manually
-- Replace 'user_32gZAchGvYFT19s7BDVJiN5WHgd' with your actual user ID if different

INSERT INTO referral_codes (user_id, code, clicks, successful_referrals, total_rewards_earned, is_active)
VALUES (
  'user_32gZAchGvYFT19s7BDVJiN5WHgd',  -- Your user ID from the logs
  'REFJIN5WHGD',                        -- Your referral code from the logs
  0,                                    -- Starting clicks (will be updated)
  0,                                    -- Starting successful referrals
  0,                                    -- Starting total rewards
  true                                  -- Active
)
ON CONFLICT (user_id) DO UPDATE SET
  code = EXCLUDED.code,
  is_active = EXCLUDED.is_active;

-- Now let's update the click count to reflect the actual clicks
-- (Since we know clicks were tracked but not counted due to missing record)
UPDATE referral_codes 
SET clicks = clicks + 1
WHERE user_id = 'user_32gZAchGvYFT19s7BDVJiN5WHgd';

-- Verify the record was created
SELECT * FROM referral_codes WHERE user_id = 'user_32gZAchGvYFT19s7BDVJiN5WHgd';
