-- Check wallet table structure and see if there are startup wallets
SELECT 
  user_id,
  points,
  lifetime_points,
  cash_cents,
  updated_at
FROM wallets 
WHERE user_id LIKE 'user_%' 
ORDER BY updated_at DESC 
LIMIT 10;

-- Check if there are any startup wallets (using startup IDs as user_id)
SELECT 
  user_id,
  points,
  lifetime_points,
  cash_cents,
  updated_at
FROM wallets 
WHERE user_id NOT LIKE 'user_%' 
ORDER BY updated_at DESC 
LIMIT 10;

-- Check startup profiles to see their IDs
SELECT 
  id,
  name,
  owner_user_id,
  created_at
FROM startup_profiles 
ORDER BY created_at DESC 
LIMIT 5;
