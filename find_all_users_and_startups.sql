-- Find all users and startup profiles to identify the correct one
-- This will show all data without limits

-- 1. Count total users
SELECT 
  'Total User Count' as check_type,
  COUNT(*) as total_users
FROM user_profiles;

-- 2. Count total startup profiles
SELECT 
  'Total Startup Count' as check_type,
  COUNT(*) as total_startups
FROM startup_profiles;

-- 3. Show ALL user profiles (no limit)
SELECT 
  'All User Profiles' as check_type,
  up.user_id,
  up.role,
  up.created_at,
  au.email,
  au.created_at as auth_created_at
FROM user_profiles up
LEFT JOIN auth.users au ON up.user_id = au.id::text
ORDER BY up.created_at DESC;

-- 4. Show ALL startup profiles (no limit)
SELECT 
  'All Startup Profiles' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at,
  sp.updated_at
FROM startup_profiles sp
ORDER BY sp.created_at DESC;

-- 5. Find startup profiles for verified users
SELECT 
  'Startup Profiles for Verified Users' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at,
  up.role as user_role,
  au.email
FROM startup_profiles sp
JOIN user_profiles up ON sp.owner_user_id = up.user_id
LEFT JOIN auth.users au ON up.user_id = au.id::text
WHERE up.role IN ('startup_verified', 'startup_unverified')
ORDER BY sp.created_at DESC;

-- 6. Check if the problematic startup ID exists anywhere
SELECT 
  'Problematic ID Search' as check_type,
  'startup_profiles' as table_name,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status::text as status
FROM startup_profiles sp
WHERE sp.id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b'

UNION ALL

SELECT 
  'Problematic ID Search' as check_type,
  'campaigns' as table_name,
  c.startup_id as startup_id,
  c.title as name,
  NULL as owner_user_id,
  c.status::text as status
FROM campaigns c
WHERE c.startup_id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b'

UNION ALL

SELECT 
  'Problematic ID Search' as check_type,
  'tasks' as table_name,
  t.campaign_id as startup_id,
  t.title as name,
  NULL as owner_user_id,
  'N/A' as status
FROM tasks t
JOIN campaigns c ON t.campaign_id = c.id
WHERE c.startup_id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';
