-- Fix incomplete OG lifetime subscriptions
-- Run this in Supabase SQL Editor

-- 1. First, let's see what we have
SELECT 
  status,
  plan_id,
  COUNT(*) as count
FROM subscriptions
GROUP BY status, plan_id;

-- 2. Update all incomplete og_lifetime subscriptions to active
UPDATE subscriptions
SET 
  status = 'active',
  updated_at = NOW()
WHERE 
  plan_id = 'og_lifetime' 
  AND status = 'incomplete';

-- 3. Verify the update
SELECT 
  status,
  plan_id,
  COUNT(*) as count
FROM subscriptions
GROUP BY status, plan_id;

-- 4. Check the exact count of active OG lifetime subscriptions
SELECT COUNT(*) as active_og_lifetime_count
FROM subscriptions
WHERE plan_id = 'og_lifetime' AND status = 'active';

-- Expected result: This should show the actual number of paid OG subscribers
-- The counter will then show: 100 - active_og_lifetime_count = remaining slots

