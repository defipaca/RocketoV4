-- ✅ FIX OG SUBSCRIPTION COUNTER - CORRECTED VERSION
-- Run this in Supabase SQL Editor

-- 1. Check current subscriptions table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'subscriptions' 
ORDER BY ordinal_position;

-- 2. Delete all 8 abandoned checkouts (no Stripe customer ID = not paid)
DELETE FROM subscriptions 
WHERE plan_id = 'og_lifetime' 
AND stripe_customer_id IS NULL;

-- 3. Verify cleanup
SELECT COUNT(*) as total_og_subscriptions FROM subscriptions WHERE plan_id = 'og_lifetime';
-- Should show: 0

-- 4. Create 1 active subscription for your real customer
-- (Replace 'YOUR_STARTUP_ID' with actual startup ID from startup_profiles table)
INSERT INTO subscriptions (
  startup_id,
  plan_id,
  status,
  created_at
) 
SELECT 
  id as startup_id,
  'og_lifetime' as plan_id,
  'active' as status,
  NOW() as created_at
FROM startup_profiles 
ORDER BY created_at DESC 
LIMIT 1;

-- 5. Verify the final count
SELECT COUNT(*) as active_og_lifetime 
FROM subscriptions 
WHERE plan_id = 'og_lifetime' AND status = 'active';

-- Expected result: 1 active subscription
-- Counter will show: 99 slots left ✅

-- 6. Show all current OG subscriptions
SELECT * FROM subscriptions WHERE plan_id = 'og_lifetime';
