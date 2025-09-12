-- Completely disable RLS on campaigns table for beta mode
-- Run this in your Supabase SQL Editor

-- Disable RLS on campaigns table
ALTER TABLE campaigns DISABLE ROW LEVEL SECURITY;

-- Also disable RLS on tasks table (used by campaigns)
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('campaigns', 'tasks');

-- Test insert to verify it works
INSERT INTO campaigns (startup_id, title, summary, details_md, budget_points, status) 
VALUES ('test-startup', 'Test Campaign', 'Test Summary', 'Test Details', 100, 'draft')
RETURNING id;

-- Clean up test record
DELETE FROM campaigns WHERE title = 'Test Campaign';

SELECT 'RLS disabled successfully on campaigns and tasks tables' as message;

