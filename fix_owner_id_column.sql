-- Fix owner_id column name issue in startup_profiles table
-- This script checks if the column exists and renames it if needed

-- 1. Check current column structure
SELECT 
  'Current Column Structure' as check_type,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'startup_profiles'
ORDER BY ordinal_position;

-- 2. Check if owner_id column exists (wrong name)
SELECT 
  'Owner ID Column Check' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_id'
    ) THEN 'owner_id column EXISTS (needs to be renamed)'
    ELSE 'owner_id column does NOT exist'
  END as status;

-- 3. Check if owner_user_id column exists (correct name)
SELECT 
  'Owner User ID Column Check' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'startup_profiles' AND column_name = 'owner_user_id'
    ) THEN 'owner_user_id column EXISTS (correct)'
    ELSE 'owner_user_id column does NOT exist'
  END as status;

-- 4. If owner_id exists but owner_user_id doesn't, rename the column
-- (This will only run if both conditions are met)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'startup_profiles' AND column_name = 'owner_id'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'startup_profiles' AND column_name = 'owner_user_id'
  ) THEN
    ALTER TABLE startup_profiles RENAME COLUMN owner_id TO owner_user_id;
    RAISE NOTICE 'Column renamed from owner_id to owner_user_id';
  ELSE
    RAISE NOTICE 'No column rename needed';
  END IF;
END $$;

-- 5. Verify the fix
SELECT 
  'Final Column Structure' as check_type,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'startup_profiles'
ORDER BY ordinal_position;

-- 6. Test a simple query to make sure it works
SELECT 
  'Test Query' as check_type,
  COUNT(*) as total_startups
FROM startup_profiles;
