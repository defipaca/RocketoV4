-- Fix the user/startup mismatch issue
-- The startup exists but belongs to a different user

-- 1. Check the current user (replace with actual user ID from console logs)
-- The startup belongs to: user_32gWcvP3kuGP1inAroDlGQUAigY
-- But the quest creation is probably using a different user ID

-- First, let's see what user is currently trying to create a quest
-- Replace 'CURRENT_USER_ID' with the actual user ID from browser console
SELECT 
  'Current User Check' as check_type,
  up.user_id,
  up.role,
  up.created_at,
  au.email
FROM user_profiles up
LEFT JOIN auth.users au ON up.user_id = au.id::text
WHERE up.user_id = 'CURRENT_USER_ID';  -- Replace with actual user ID from console

-- 2. Check if the current user has their own startup profile
SELECT 
  'Current User Startup' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
WHERE sp.owner_user_id = 'CURRENT_USER_ID';  -- Replace with actual user ID from console

-- 3. Show the DefinityGG startup details
SELECT 
  'DefinityGG Startup' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at,
  sp.website,
  sp.description
FROM startup_profiles sp
WHERE sp.id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b';

-- 4. Check if there are any campaigns for DefinityGG
SELECT 
  'DefinityGG Campaigns' as check_type,
  c.id as campaign_id,
  c.title,
  c.startup_id,
  c.status,
  c.created_at
FROM campaigns c
WHERE c.startup_id = '112c5670-b5e6-4226-b1ef-1a2eaa67839b'
ORDER BY c.created_at DESC;

-- 5. Find all startup profiles to see what's available
SELECT 
  'All Startup Profiles' as check_type,
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_user_id,
  sp.status,
  sp.created_at
FROM startup_profiles sp
ORDER BY sp.created_at DESC;

-- 6. If the current user doesn't have a startup profile, they need to create one
-- The solution is to either:
-- A) Create a new startup profile for the current user, OR
-- B) Use the existing DefinityGG profile (if they're the same person with different user IDs)
