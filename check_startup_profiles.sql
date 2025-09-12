-- Check startup profiles and user IDs
-- Run this in your Supabase SQL Editor

-- Check all startup profiles
SELECT 
  id,
  owner_user_id,
  name,
  status,
  created_at
FROM startup_profiles
ORDER BY created_at DESC;

-- Check if there are any startup profiles at all
SELECT 
  'Total startup profiles: ' || COUNT(*) as count
FROM startup_profiles;

-- Check for any profiles with specific user IDs (replace with actual user ID if known)
-- SELECT * FROM startup_profiles WHERE owner_user_id = 'your-user-id-here';

-- Check the structure of the startup_profiles table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'startup_profiles'
ORDER BY ordinal_position;

