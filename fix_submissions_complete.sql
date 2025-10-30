-- Complete fix for submissions API PGRST116 error
-- This addresses both RLS policy issues and ensures proper error handling

-- Step 1: Fix the RLS policies to work with Clerk user IDs (text format)
-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can read own submissions" ON submissions;
DROP POLICY IF EXISTS "Users can insert own submissions" ON submissions;
DROP POLICY IF EXISTS "Users can update own submissions" ON submissions;
DROP POLICY IF EXISTS "Campaign owners can read submissions" ON submissions;
DROP POLICY IF EXISTS "Campaign owners can update submissions" ON submissions;
DROP POLICY IF EXISTS "Admins can read all submissions" ON submissions;
DROP POLICY IF EXISTS "Admins can update all submissions" ON submissions;

-- Create new policies that work with Clerk user IDs (text format)
CREATE POLICY "Users can read own submissions" ON submissions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can insert own submissions" ON submissions
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Users can update own submissions" ON submissions
  FOR UPDATE TO public
  USING (get_clerk_user_id() = user_id)
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Campaign owners can read submissions" ON submissions
  FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1 FROM tasks t
      JOIN campaigns c ON t.campaign_id = c.id
      JOIN startup_profiles s ON c.startup_id = s.id
      WHERE t.id = task_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Campaign owners can update submissions" ON submissions
  FOR UPDATE TO public
  USING (
    EXISTS (
      SELECT 1 FROM tasks t
      JOIN campaigns c ON t.campaign_id = c.id
      JOIN startup_profiles s ON c.startup_id = s.id
      WHERE t.id = task_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Admins can read all submissions" ON submissions
  FOR SELECT TO public
  USING (is_admin());

CREATE POLICY "Admins can update all submissions" ON submissions
  FOR UPDATE TO public
  USING (is_admin());

-- Step 2: Also fix other tables that might have similar issues
-- Fix wallets table policies
DROP POLICY IF EXISTS "Users can read own wallet" ON wallets;
DROP POLICY IF EXISTS "Users can insert own wallet" ON wallets;
DROP POLICY IF EXISTS "Admins can read all wallets" ON wallets;

CREATE POLICY "Users can read own wallet" ON wallets
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can insert own wallet" ON wallets
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all wallets" ON wallets
  FOR SELECT TO public
  USING (is_admin());

-- Fix transactions table policies
DROP POLICY IF EXISTS "Users can read own transactions" ON transactions;
DROP POLICY IF EXISTS "Admins can read all transactions" ON transactions;

CREATE POLICY "Users can read own transactions" ON transactions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all transactions" ON transactions
  FOR SELECT TO public
  USING (is_admin());

-- Fix redemptions table policies
DROP POLICY IF EXISTS "Users can read own redemptions" ON redemptions;
DROP POLICY IF EXISTS "Users can insert own redemptions" ON redemptions;
DROP POLICY IF EXISTS "Admins can read all redemptions" ON redemptions;

CREATE POLICY "Users can read own redemptions" ON redemptions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can insert own redemptions" ON redemptions
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all redemptions" ON redemptions
  FOR SELECT TO public
  USING (is_admin());

-- Step 3: Test the specific query that was failing
-- This should now work without the PGRST116 error
SELECT * FROM submissions 
WHERE user_id = 'user_32EUTIJrdHa7E2dno6buRHqehrF' 
AND task_id = '281aeb73-0832-4b8f-832c-15ae7993243a';

-- Step 4: Verify the policies are working correctly
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename IN ('submissions', 'wallets', 'transactions', 'redemptions')
ORDER BY tablename, policyname;

-- Step 5: Test the get_clerk_user_id function
SELECT get_clerk_user_id() as current_user_id;

-- Step 6: Verify RLS is enabled and working
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('submissions', 'wallets', 'transactions', 'redemptions');

-- Note: The code changes in packages/data/src/submissions.ts also need to be deployed
-- to handle the PGRST116 error properly by using .maybeSingle() instead of .single()

