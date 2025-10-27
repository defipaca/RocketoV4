-- Find the correct startup ID for the user
-- This will help us identify the actual startup profile that should be used

-- 1. Check if the problematic startup ID exists
SELECT 
  'Problematic ID Check' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
WHERE sp.id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';

-- 2. Find all startup profiles to see what exists
SELECT 
  'All Startup Profiles' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
ORDER BY sp.created_at DESC
LIMIT 10;

-- 3. Find startup profiles by owner user ID (if we know the user)
-- Replace 'USER_ID_HERE' with the actual user ID from the console logs
SELECT 
  'Startup by Owner' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
WHERE sp.owner_user_id = 'USER_ID_HERE'  -- Replace with actual user ID
ORDER BY sp.created_at DESC;

-- 4. Check user profiles to find the user
SELECT 
  'User Profiles' as check_type,
  up.user_id,
  up.role,
  up.created_at,
  au.email
FROM user_profiles up
LEFT JOIN auth.users au ON up.user_id = au.id::text
ORDER BY up.created_at DESC
LIMIT 10;

-- 5. If we find the correct startup ID, we can update any references
-- This is just for reference - don't run unless you're sure
-- UPDATE campaigns SET startup_id = 'CORRECT_STARTUP_ID' WHERE startup_id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';
