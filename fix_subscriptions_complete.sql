-- Complete fix for subscriptions RLS issues
-- This script will completely disable RLS and remove all policies

-- Step 1: Drop ALL existing policies on subscriptions table
DROP POLICY IF EXISTS "Startup owners can read their subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Admins can read all subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Startup owners can insert subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Allow subscription creation for authenticated users" ON subscriptions;
DROP POLICY IF EXISTS "Allow subscription reading for authenticated users" ON subscriptions;
DROP POLICY IF EXISTS "Allow subscription updates for authenticated users" ON subscriptions;
DROP POLICY IF EXISTS "Allow subscription deletion for authenticated users" ON subscriptions;
DROP POLICY IF EXISTS "Allow all subscription operations for beta" ON subscriptions;

-- Step 2: Completely disable RLS on subscriptions table
ALTER TABLE subscriptions DISABLE ROW LEVEL SECURITY;

-- Step 3: Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'subscriptions';

-- Step 4: Verify no policies exist
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE tablename = 'subscriptions';

-- Step 5: Test insert (this should work now)
-- You can run this to test:
-- INSERT INTO subscriptions (startup_id, status, plan_id) 
-- VALUES ('00000000-0000-0000-0000-000000000000', 'incomplete', 'test-plan');

-- Step 6: If you want to re-enable RLS later with permissive policies, uncomment below:
-- ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Allow all operations" ON subscriptions FOR ALL TO public USING (true) WITH CHECK (true);
