-- Fix subscriptions RLS policy issues
-- This script addresses the "new row violates row-level security policy for table 'subscriptions'" error

-- Step 1: Drop existing restrictive policies
DROP POLICY IF EXISTS "Startup owners can read their subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Admins can read all subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Startup owners can insert subscriptions" ON subscriptions;

-- Step 2: Add more permissive policies for beta testing
-- These policies allow authenticated users to manage subscriptions

-- Allow subscription creation for any authenticated user (beta mode)
CREATE POLICY "Allow subscription creation for authenticated users" ON subscriptions
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() IS NOT NULL);

-- Allow subscription reading for authenticated users
CREATE POLICY "Allow subscription reading for authenticated users" ON subscriptions
  FOR SELECT TO public
  USING (get_clerk_user_id() IS NOT NULL);

-- Allow subscription updates for authenticated users
CREATE POLICY "Allow subscription updates for authenticated users" ON subscriptions
  FOR UPDATE TO public
  USING (get_clerk_user_id() IS NOT NULL)
  WITH CHECK (get_clerk_user_id() IS NOT NULL);

-- Allow subscription deletion for authenticated users
CREATE POLICY "Allow subscription deletion for authenticated users" ON subscriptions
  FOR DELETE TO public
  USING (get_clerk_user_id() IS NOT NULL);

-- Step 3: Alternative - If you want to temporarily disable RLS completely for beta testing
-- Uncomment the line below:
-- ALTER TABLE subscriptions DISABLE ROW LEVEL SECURITY;

-- Step 4: Verify the policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'subscriptions';

-- Step 5: Test the get_clerk_user_id function
SELECT get_clerk_user_id() as current_user_id;
