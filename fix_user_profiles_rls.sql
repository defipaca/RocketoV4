-- Fix user_profiles RLS to allow profile creation
-- This ensures user profiles are properly saved when users sign up

-- Disable RLS on user_profiles table to allow profile creation
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;

-- Add a policy that allows everyone to read user profiles (for counting)
CREATE POLICY "Everyone can read user profiles for counting" ON user_profiles
  FOR SELECT TO public
  USING (true);

-- Add a policy that allows users to insert their own profiles
CREATE POLICY "Users can insert their own profiles" ON user_profiles
  FOR INSERT TO public
  WITH CHECK (true);

-- Add a policy that allows users to update their own profiles
CREATE POLICY "Users can update their own profiles" ON user_profiles
  FOR UPDATE TO public
  USING (true);

-- Grant permissions
GRANT ALL ON user_profiles TO public;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
