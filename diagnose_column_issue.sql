-- Quick diagnostic to check the current state of startup_profiles table
-- Run this in Supabase SQL Editor to see what's happening

-- 1. Check all columns in startup_profiles table
SELECT 
  'Column Structure' as check_type,
  column_name,
  data_type,
  is_nullable,
  ordinal_position
FROM information_schema.columns
WHERE table_name = 'startup_profiles'
ORDER BY ordinal_position;

-- 2. Check if owner_id column exists (wrong name)
SELECT 
  'Owner ID Check' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_id'
    ) THEN '❌ owner_id column EXISTS (this is the problem!)'
    ELSE '✅ owner_id column does NOT exist'
  END as status;

-- 3. Check if owner_user_id column exists (correct name)
SELECT 
  'Owner User ID Check' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_user_id'
    ) THEN '✅ owner_user_id column EXISTS (correct)'
    ELSE '❌ owner_user_id column does NOT exist'
  END as status;

-- 4. Test the problematic query that's failing
SELECT 
  'Test Query with owner_id' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_id'
    ) THEN 'This query would work'
    ELSE 'This query would FAIL (column does not exist)'
  END as result;

-- 5. Test the correct query
SELECT 
  'Test Query with owner_user_id' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_user_id'
    ) THEN 'This query would work'
    ELSE 'This query would FAIL (column does not exist)'
  END as result;

-- 6. Show sample data (if any)
SELECT 
  'Sample Data' as check_type,
  id,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_user_id'
    ) THEN owner_user_id
    ELSE 'owner_user_id column not found'
  END as owner_user_id,
  name,
  status
FROM startup_profiles
LIMIT 3;
