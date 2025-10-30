-- Fix submissions RLS policies to handle Clerk user IDs properly
-- This addresses the PGRST116 error: "Cannot coerce the result to a single JSON object"

-- The issue is that the submissions table stores user_id as text (Clerk user ID format)
-- but the RLS policies are using auth.uid() which returns UUID format
-- We need to update the policies to use get_clerk_user_id() function instead

-- Step 1: Drop existing problematic policies
DROP POLICY IF EXISTS "Users can read own submissions" ON submissions;
DROP POLICY IF EXISTS "Users can insert own submissions" ON submissions;
DROP POLICY IF EXISTS "Users can update own submissions" ON submissions;
DROP POLICY IF EXISTS "Campaign owners can read submissions" ON submissions;
DROP POLICY IF EXISTS "Campaign owners can update submissions" ON submissions;
DROP POLICY IF EXISTS "Admins can read all submissions" ON submissions;
DROP POLICY IF EXISTS "Admins can update all submissions" ON submissions;

-- Step 2: Create new policies that work with Clerk user IDs (text format)
-- Users can read their own submissions
CREATE POLICY "Users can read own submissions" ON submissions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

-- Users can insert their own submissions
CREATE POLICY "Users can insert own submissions" ON submissions
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

-- Users can update their own submissions
CREATE POLICY "Users can update own submissions" ON submissions
  FOR UPDATE TO public
  USING (get_clerk_user_id() = user_id)
  WITH CHECK (get_clerk_user_id() = user_id);

-- Campaign owners can read submissions for their campaigns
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

-- Campaign owners can update submissions for their campaigns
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

-- Admins can read all submissions
CREATE POLICY "Admins can read all submissions" ON submissions
  FOR SELECT TO public
  USING (is_admin());

-- Admins can update all submissions
CREATE POLICY "Admins can update all submissions" ON submissions
  FOR UPDATE TO public
  USING (is_admin());

-- Step 3: Also fix the wallets table policies to be consistent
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

-- Step 4: Fix transactions table policies
DROP POLICY IF EXISTS "Users can read own transactions" ON transactions;
DROP POLICY IF EXISTS "Admins can read all transactions" ON transactions;

CREATE POLICY "Users can read own transactions" ON transactions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all transactions" ON transactions
  FOR SELECT TO public
  USING (is_admin());

-- Step 5: Fix redemptions table policies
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

-- Step 6: Verify the policies are working
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename IN ('submissions', 'wallets', 'transactions', 'redemptions')
ORDER BY tablename, policyname;

-- Step 7: Test the get_clerk_user_id function
SELECT get_clerk_user_id() as current_user_id;

-- Step 8: Test a sample query to verify it works
-- This should now work without the PGRST116 error
SELECT * FROM submissions 
WHERE user_id = 'user_32EUTIJrdHa7E2dno6buRHqehrF' 
AND task_id = '281aeb73-0832-4b8f-832c-15ae7993243a';

