-- Fix user_profiles RLS policy to allow public read access for counting
-- This allows the metrics service to count all user profiles

CREATE POLICY "Everyone can read user profiles for counting" ON user_profiles
  FOR SELECT TO public
  USING (true);

