-- Test RLS status and policies
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'campaigns';

-- Check if there are any policies on campaigns table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'campaigns';

-- Test direct insert without authentication
INSERT INTO campaigns (startup_id, title, summary, details_md, budget_points, status) 
VALUES ('test-startup', 'Test Campaign', 'Test Summary', 'Test Details', 100, 'draft')
RETURNING id;
