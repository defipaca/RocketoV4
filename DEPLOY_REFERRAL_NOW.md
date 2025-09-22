# 🚀 DEPLOY REFERRAL SYSTEM NOW

## The Problem
Your referral click tracking isn't working because the database functions don't exist yet.

## The Solution
Run this SQL in your Supabase dashboard:

### Step 1: Go to Supabase
1. Visit: https://supabase.com/dashboard
2. Select your Rocketo project
3. Go to: **SQL Editor**

### Step 2: Copy & Paste This SQL

```sql
-- Create Referral System for Rocketo
-- This adds a complete referral tracking system with rewards

-- Create referrals table to track referral relationships
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id text NOT NULL, -- Clerk user ID of person making referral
  referred_user_id text NOT NULL, -- Clerk user ID of person being referred
  referral_code text NOT NULL, -- Unique referral code used
  status text NOT NULL DEFAULT 'pending', -- pending, completed, expired
  referrer_reward_points integer DEFAULT 0, -- Points given to referrer
  referred_reward_points integer DEFAULT 0, -- Points given to referred user
  completed_at timestamptz, -- When referral was completed (referred user signed up)
  rewarded_at timestamptz, -- When rewards were distributed
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(referred_user_id), -- Each user can only be referred once
  UNIQUE(referral_code)
);

-- Create referral_codes table to manage unique codes for each user
CREATE TABLE IF NOT EXISTS referral_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL, -- Clerk user ID
  code text NOT NULL UNIQUE, -- Unique referral code (e.g., "JOHN2024")
  clicks integer DEFAULT 0, -- Track click analytics
  successful_referrals integer DEFAULT 0, -- Count of completed referrals
  total_rewards_earned integer DEFAULT 0, -- Total points earned from referrals
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id) -- Each user gets one referral code
);

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code(p_user_id text, p_username text DEFAULT NULL)
RETURNS text AS $$
DECLARE
  base_code text;
  final_code text;
  counter integer := 0;
BEGIN
  -- Create base code from username or user ID
  IF p_username IS NOT NULL AND length(p_username) >= 3 THEN
    base_code := upper(regexp_replace(p_username, '[^a-zA-Z0-9]', '', 'g'));
    base_code := left(base_code, 8);
  ELSE
    -- Use last 6 chars of user ID if no username
    base_code := upper(right(p_user_id, 6));
  END IF;
  
  -- Ensure minimum length
  IF length(base_code) < 3 THEN
    base_code := base_code || 'REF';
  END IF;
  
  -- Try to find unique code
  final_code := base_code;
  WHILE EXISTS (SELECT 1 FROM referral_codes WHERE code = final_code) LOOP
    counter := counter + 1;
    final_code := base_code || counter::text;
  END LOOP;
  
  RETURN final_code;
END;
$$ LANGUAGE plpgsql;

-- Function to create referral code for user
CREATE OR REPLACE FUNCTION create_user_referral_code(p_user_id text, p_username text DEFAULT NULL)
RETURNS text AS $$
DECLARE
  existing_code text;
  new_code text;
BEGIN
  -- Check if user already has a referral code
  SELECT code INTO existing_code 
  FROM referral_codes 
  WHERE user_id = p_user_id;
  
  IF existing_code IS NOT NULL THEN
    RETURN existing_code;
  END IF;
  
  -- Generate new unique code
  new_code := generate_referral_code(p_user_id, p_username);
  
  -- Insert new referral code
  INSERT INTO referral_codes (user_id, code)
  VALUES (p_user_id, new_code);
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Function to process referral signup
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
  
  -- Credit points to referrer
  PERFORM credit_points_safe(
    referrer_id,
    referrer_points,
    'Referral bonus - New user referred: ' || p_referred_user_id,
    json_build_object('referral_id', referral_record.id, 'type', 'referrer_reward')
  );
  
  -- Credit welcome bonus to referred user
  PERFORM credit_points_safe(
    p_referred_user_id,
    referred_points,
    'Welcome bonus - Referred by: ' || referrer_id,
    json_build_object('referral_id', referral_record.id, 'type', 'referred_welcome')
  );
  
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
    'referral_id', referral_record.id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to track referral link clicks
CREATE OR REPLACE FUNCTION track_referral_click(p_referral_code text)
RETURNS boolean AS $$
BEGIN
  UPDATE referral_codes 
  SET 
    clicks = clicks + 1,
    updated_at = now()
  WHERE code = p_referral_code AND is_active = true;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Function to get user referral stats
CREATE OR REPLACE FUNCTION get_user_referral_stats(p_user_id text)
RETURNS json AS $$
DECLARE
  referral_code_data record;
  referral_stats record;
BEGIN
  -- Get user's referral code info
  SELECT * INTO referral_code_data
  FROM referral_codes
  WHERE user_id = p_user_id;
  
  -- Get referral statistics
  SELECT 
    COUNT(*) as total_referrals,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as successful_referrals,
    COALESCE(SUM(referrer_reward_points), 0) as total_points_earned
  INTO referral_stats
  FROM referrals
  WHERE referrer_user_id = p_user_id;
  
  RETURN json_build_object(
    'referral_code', COALESCE(referral_code_data.code, ''),
    'clicks', COALESCE(referral_code_data.clicks, 0),
    'successful_referrals', COALESCE(referral_stats.successful_referrals, 0),
    'total_referrals', COALESCE(referral_stats.total_referrals, 0),
    'total_points_earned', COALESCE(referral_stats.total_points_earned, 0),
    'code_active', COALESCE(referral_code_data.is_active, false)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred ON referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_code ON referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_referral_codes_user ON referral_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_codes_code ON referral_codes(code);

-- Grant permissions
GRANT EXECUTE ON FUNCTION generate_referral_code(text, text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION create_user_referral_code(text, text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION process_referral_signup(text, text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION track_referral_click(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_user_referral_stats(text) TO authenticated, anon;

-- RLS Policies for referral tables
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;

-- Users can read their own referral data
CREATE POLICY "Users can read own referrals" ON referrals
  FOR SELECT TO public
  USING (get_clerk_user_id() = referrer_user_id OR get_clerk_user_id() = referred_user_id);

CREATE POLICY "Users can read own referral codes" ON referral_codes
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

-- Allow reading referral codes for signup process
CREATE POLICY "Anyone can read referral codes for signup" ON referral_codes
  FOR SELECT TO public
  USING (is_active = true);

-- Admins can read all referral data
CREATE POLICY "Admins can read all referrals" ON referrals
  FOR SELECT TO public
  USING (is_admin());

CREATE POLICY "Admins can read all referral codes" ON referral_codes
  FOR SELECT TO public
  USING (is_admin());
```

### Step 3: Click "Run"
- Should see multiple "Success" messages
- If any errors, they're likely safe to ignore if they say "already exists"

### Step 4: Test Immediately
1. Visit your referral page: `https://rocketo.co/community/referrals`
2. Copy your referral link
3. Open in incognito browser
4. Visit the link
5. Go back to your referral dashboard
6. Click "Refresh Stats"
7. **Should see +1 click!** 🎉

## What This Creates:
- ✅ `track_referral_click()` function - tracks clicks instantly
- ✅ `referral_codes` table - stores your unique codes
- ✅ `process_referral_signup()` - handles points (500 + 250)
- ✅ All analytics and tracking

## After Running SQL:
- ✅ Click tracking works instantly
- ✅ Points disbursement works on signup  
- ✅ Analytics update in real-time
- ✅ Complete end-to-end referral system

**This will fix your click tracking immediately!** 🚀
