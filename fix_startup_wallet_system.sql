-- Fix startup wallet system
-- Create wallets for all existing startups with 500 points each

-- Step 1: Create wallets for all existing startups
INSERT INTO wallets (user_id, points, lifetime_points, cash_cents, created_at, updated_at)
SELECT 
  sp.id as user_id,  -- Use startup ID as user_id for startup wallets
  500 as points,     -- Give each startup 500 points for quest creation
  500 as lifetime_points,
  0 as cash_cents,
  NOW() as created_at,
  NOW() as updated_at
FROM startup_profiles sp
WHERE NOT EXISTS (
  SELECT 1 FROM wallets w WHERE w.user_id = sp.id
);

-- Step 2: Check the results
SELECT 
  'Startup wallets created' as status,
  COUNT(*) as count
FROM wallets 
WHERE user_id NOT LIKE 'user_%';

-- Step 3: Show all startup wallets
SELECT 
  w.user_id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  w.points,
  w.lifetime_points,
  w.created_at
FROM wallets w
JOIN startup_profiles sp ON w.user_id = sp.id
ORDER BY w.created_at DESC;
