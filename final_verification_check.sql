-- Final Verification Check
-- Run this to verify all systems are working correctly

-- 1. Check that debit_points_safe function exists
SELECT 'Checking debit_points_safe function...' as check_name;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'debit_points_safe';

-- 2. Check that credit_points_safe function exists
SELECT 'Checking credit_points_safe function...' as check_name;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'credit_points_safe';

-- 3. Check wallet table structure
SELECT 'Checking wallet table structure...' as check_name;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'wallets' 
ORDER BY ordinal_position;

-- 4. Check transactions table structure
SELECT 'Checking transactions table structure...' as check_name;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'transactions' 
ORDER BY ordinal_position;

-- 5. Check campaigns table structure
SELECT 'Checking campaigns table structure...' as check_name;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'campaigns' 
ORDER BY ordinal_position;

-- 6. Check RLS policies are enabled
SELECT 'Checking RLS policies...' as check_name;
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('wallets', 'transactions', 'campaigns', 'tasks', 'submissions');

-- 7. Summary
SELECT '✅ Final Verification Complete!' as status;
