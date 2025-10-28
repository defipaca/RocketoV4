-- Fix RLS policies to allow leaderboard functionality
-- This allows reading wallets and user profiles for leaderboard display

-- Allow everyone to read wallets for leaderboard (public read access)
CREATE POLICY "Everyone can read wallets for leaderboard" ON wallets
  FOR SELECT TO public
  USING (true);

-- Allow everyone to read user profiles for leaderboard (public read access)  
CREATE POLICY "Everyone can read user profiles for leaderboard" ON user_profiles
  FOR SELECT TO public
  USING (true);

-- Allow everyone to read submissions for quest completion counting
CREATE POLICY "Everyone can read submissions for counting" ON submissions
  FOR SELECT TO public
  USING (true);

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
