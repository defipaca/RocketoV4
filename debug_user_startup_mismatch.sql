-- Debug user ID and startup profile mismatch
-- This will help us understand why the startup ID is not found

-- 1. Check all startup profiles and their owner IDs
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at,
  LENGTH(sp.owner_user_id) as owner_id_length,
  sp.owner_user_id::text as owner_id_text
FROM startup_profiles sp
ORDER BY sp.created_at DESC
LIMIT 10;

-- 2. Check all user profiles and their IDs
SELECT 
  up.user_id,
  up.role,
  up.created_at,
  LENGTH(up.user_id) as user_id_length,
  up.user_id::text as user_id_text
FROM user_profiles up
ORDER BY up.created_at DESC
LIMIT 10;

-- 3. Check auth.users table for comparison
SELECT 
  au.id as auth_id,
  au.email,
  au.created_at,
  LENGTH(au.id::text) as auth_id_length,
  au.id::text as auth_id_text
FROM auth.users au
ORDER BY au.created_at DESC
LIMIT 10;

-- 4. Try to find the specific problematic startup ID
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
WHERE sp.id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';

-- 5. Check if there are any startup profiles with similar IDs
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status
FROM startup_profiles sp
WHERE sp.id::text LIKE '%112c5670%'
   OR sp.id::text LIKE '%b5e6%'
   OR sp.id::text LIKE '%b1ef%'
   OR sp.id::text LIKE '%1a2eaa%';

-- 6. Check for any startup profiles that might belong to the same user
-- (This will help us find the correct startup ID)
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
WHERE sp.owner_user_id IN (
  SELECT up.user_id 
  FROM user_profiles up 
  WHERE up.role IN ('startup_unverified', 'startup_verified')
)
ORDER BY sp.created_at DESC;
