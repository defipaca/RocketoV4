-- Debug startup ID issue in production
-- This will help us understand why the startup ID is not found

-- 1. Check if the specific startup ID exists
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_id,
  sp.status,
  sp.created_at,
  sp.updated_at
FROM startup_profiles sp
WHERE sp.id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';

-- 2. Check all startup profiles to see what IDs exist
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
ORDER BY sp.created_at DESC
LIMIT 10;

-- 3. Check if there are any user profiles that might be causing the issue
SELECT 
  up.user_id,
  up.role,
  up.created_at,
  au.email,
  au.created_at as auth_created_at
FROM user_profiles up
LEFT JOIN auth.users au ON up.user_id = au.id::text
ORDER BY up.created_at DESC
LIMIT 10;

-- 4. Check if there are any campaigns for this startup ID
SELECT 
  c.id as campaign_id,
  c.title,
  c.startup_id,
  c.status,
  c.created_at
FROM campaigns c
WHERE c.startup_id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';

-- 5. Check if there are any startup profiles with similar IDs
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_id,
  sp.status
FROM startup_profiles sp
WHERE sp.id::text LIKE '%112c5670%'
   OR sp.id::text LIKE '%b5e6%'
   OR sp.id::text LIKE '%b1ef%'
   OR sp.id::text LIKE '%1a2eaa%';
