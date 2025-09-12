-- FORCE DISABLE RLS - Run this in Supabase SQL Editor
-- This will completely disable RLS and remove all policies

-- Step 1: Drop ALL policies on campaigns table
DROP POLICY IF EXISTS "Startup owners can manage own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Everyone can read published campaigns" ON campaigns;
DROP POLICY IF EXISTS "Admins can read all campaigns" ON campaigns;
DROP POLICY IF EXISTS "Beta mode: Allow campaign creation" ON campaigns;
DROP POLICY IF EXISTS "Beta mode: Allow campaign updates" ON campaigns;
DROP POLICY IF EXISTS "Beta mode: Allow campaign reads" ON campaigns;
DROP POLICY IF EXISTS "Beta mode: Allow campaign deletes" ON campaigns;
DROP POLICY IF EXISTS "Beta mode: Allow all operations" ON campaigns;

-- Step 2: Drop ALL policies on tasks table
DROP POLICY IF EXISTS "Startup owners can manage own tasks" ON tasks;
DROP POLICY IF EXISTS "Everyone can read published tasks" ON tasks;
DROP POLICY IF EXISTS "Admins can read all tasks" ON tasks;
DROP POLICY IF EXISTS "Beta mode: Allow task creation" ON tasks;
DROP POLICY IF EXISTS "Beta mode: Allow task updates" ON tasks;
DROP POLICY IF EXISTS "Beta mode: Allow task reads" ON tasks;
DROP POLICY IF EXISTS "Beta mode: Allow task deletes" ON tasks;
DROP POLICY IF EXISTS "Beta mode: Allow all operations" ON tasks;

-- Step 3: Force disable RLS on both tables
ALTER TABLE campaigns DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;

-- Step 4: Verify RLS is disabled
SELECT 
  schemaname, 
  tablename, 
  rowsecurity as rls_enabled,
  CASE 
    WHEN rowsecurity THEN '❌ RLS STILL ENABLED' 
    ELSE '✅ RLS DISABLED' 
  END as status
FROM pg_tables 
WHERE tablename IN ('campaigns', 'tasks')
ORDER BY tablename;

-- Step 5: Verify no policies remain
SELECT 
  schemaname, 
  tablename, 
  policyname,
  'POLICY STILL EXISTS' as warning
FROM pg_policies 
WHERE tablename IN ('campaigns', 'tasks')
ORDER BY tablename, policyname;

-- Step 6: Test insert to verify it works
DO $$
DECLARE
  test_startup_id TEXT;
  test_campaign_id TEXT;
BEGIN
  -- Get first startup profile ID
  SELECT id INTO test_startup_id FROM startup_profiles LIMIT 1;
  
  IF test_startup_id IS NOT NULL THEN
    -- Try to insert test campaign
    INSERT INTO campaigns (startup_id, title, summary, details_md, budget_points, status) 
    VALUES (test_startup_id, 'RLS Test Campaign - ' || extract(epoch from now()), 'Test Summary', 'Test Details', 100, 'draft')
    RETURNING id INTO test_campaign_id;
    
    RAISE NOTICE '✅ Campaign insert successful! ID: %', test_campaign_id;
    
    -- Try to insert test task
    INSERT INTO tasks (campaign_id, title, type, instructions_md, reward_points, max_completions, requires_proof, proof_type, order_index)
    VALUES (test_campaign_id, 'Test Task', 'custom', 'Test instructions', 50, 10, false, 'text', 0);
    
    RAISE NOTICE '✅ Task insert successful!';
    
    -- Clean up test data
    DELETE FROM tasks WHERE campaign_id = test_campaign_id;
    DELETE FROM campaigns WHERE id = test_campaign_id;
    
    RAISE NOTICE '🧹 Test data cleaned up';
  ELSE
    RAISE NOTICE '⚠️ No startup profiles found - cannot test campaign creation';
  END IF;
END $$;

SELECT 'RLS FORCE DISABLED - Test completed!' as message;
