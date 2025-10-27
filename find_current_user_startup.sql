-- Find the current user's startup profile
-- Run this after checking the browser console for the user ID

-- 1. First, check what user ID is being used (you'll need to replace USER_ID_HERE with the actual ID from console)
-- Replace 'USER_ID_HERE' with the user ID from the browser console logs
SELECT 
  'Current User Check' as check_type,
  up.user_id,
  up.role,
  up.created_at,
  au.email
FROM user_profiles up
LEFT JOIN auth.users au ON up.user_id = au.id::text
WHERE up.user_id = 'USER_ID_HERE';  -- Replace with actual user ID

-- 2. Find startup profile for the current user
SELECT 
  'Current User Startup' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at,
  sp.website,
  sp.description
FROM startup_profiles sp
WHERE sp.owner_user_id = 'USER_ID_HERE';  -- Replace with actual user ID

-- 3. If no startup found, check if there are any startup profiles at all
SELECT 
  'Any Startup Profiles' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
ORDER BY sp.created_at DESC;

-- 4. Check if there are any campaigns with the problematic ID
SELECT 
  'Campaigns with Problematic ID' as check_type,
  c.id as campaign_id,
  c.title,
  c.startup_id,
  c.status,
  c.created_at
FROM campaigns c
WHERE c.startup_id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';

-- 5. Find the most recent startup profiles
SELECT 
  'Recent Startup Profiles' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at,
  up.role as user_role
FROM startup_profiles sp
LEFT JOIN user_profiles up ON sp.owner_user_id = up.user_id
ORDER BY sp.created_at DESC
LIMIT 20;
