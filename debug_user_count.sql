-- Debug query to understand user counting discrepancy
-- This will help us see the actual user distribution

-- Check total users in auth.users
SELECT 
  'auth.users total' as source,
  COUNT(*) as count
FROM auth.users

UNION ALL

-- Check user_profiles by role
SELECT 
  'user_profiles by role: ' || role as source,
  COUNT(*) as count
FROM user_profiles
GROUP BY role

UNION ALL

-- Check user_profiles total
SELECT 
  'user_profiles total' as source,
  COUNT(*) as count
FROM user_profiles

UNION ALL

-- Check users with specific roles (what we're counting as "registered")
SELECT 
  'startup + admin users' as source,
  COUNT(*) as count
FROM user_profiles
WHERE role IN ('startup_unverified', 'startup_verified', 'admin')

UNION ALL

-- Check community users (what we're counting as "waitlist")
SELECT 
  'community users' as source,
  COUNT(*) as count
FROM user_profiles
WHERE role = 'community'

UNION ALL

-- Check if there are users in auth.users but not in user_profiles
SELECT 
  'auth.users without user_profiles' as source,
  COUNT(*) as count
FROM auth.users au
LEFT JOIN user_profiles up ON au.id::text = up.user_id
WHERE up.user_id IS NULL

ORDER BY source;
