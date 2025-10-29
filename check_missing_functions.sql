-- Check for missing RPC functions that might be causing issues

-- Check if credit_points_safe exists
SELECT 'Checking credit_points_safe function...' as status;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'credit_points_safe';

-- Check if debit_points_safe exists
SELECT 'Checking debit_points_safe function...' as status;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'debit_points_safe';

-- Check if get_available_quests_for_new_user exists
SELECT 'Checking get_available_quests_for_new_user function...' as status;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'get_available_quests_for_new_user';

-- Check if validate_campaign_creation_eligibility exists
SELECT 'Checking validate_campaign_creation_eligibility function...' as status;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'validate_campaign_creation_eligibility';

-- Test a simple query to see if basic functionality works
SELECT 'Testing basic query...' as status;
SELECT COUNT(*) as task_count FROM tasks;

SELECT 'Function check completed!' as message;
