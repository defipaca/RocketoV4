-- Verify RLS status and test database operations
-- Run this in your Supabase SQL Editor

-- Check RLS status on all relevant tables
SELECT 
  schemaname, 
  tablename, 
  rowsecurity as rls_enabled,
  CASE 
    WHEN rowsecurity THEN '❌ RLS ENABLED' 
    ELSE '✅ RLS DISABLED' 
  END as status
FROM pg_tables 
WHERE tablename IN ('campaigns', 'tasks', 'startup_profiles', 'submissions', 'wallets')
ORDER BY tablename;

-- Check for any remaining policies
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive,
  cmd as command,
  roles
FROM pg_policies 
WHERE tablename IN ('campaigns', 'tasks', 'startup_profiles', 'submissions', 'wallets')
ORDER BY tablename, policyname;

-- Test basic operations
SELECT 'Testing basic operations...' as message;

-- Test 1: Check if we have any startup profiles
SELECT 
  'Startup Profiles Count: ' || COUNT(*) as startup_count
FROM startup_profiles;

-- Test 2: Check if we have any existing campaigns
SELECT 
  'Existing Campaigns Count: ' || COUNT(*) as campaign_count
FROM campaigns;

-- Test 3: Try to insert a test campaign (if we have startup profiles)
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
    VALUES (test_startup_id, 'RLS Test Campaign', 'Test Summary', 'Test Details', 100, 'draft')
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

SELECT 'RLS verification complete!' as message;

