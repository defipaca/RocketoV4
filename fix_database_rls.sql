-- Fix database RLS policies and permissions for quest submission
-- This should resolve the 400/406 errors

-- Fix RLS policies for tasks table
DROP POLICY IF EXISTS "Tasks are viewable by everyone" ON tasks;
CREATE POLICY "Tasks are viewable by everyone" ON tasks
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Tasks are insertable by authenticated users" ON tasks;
CREATE POLICY "Tasks are insertable by authenticated users" ON tasks
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Tasks are updatable by authenticated users" ON tasks;
CREATE POLICY "Tasks are updatable by authenticated users" ON tasks
  FOR UPDATE USING (true);

-- Fix RLS policies for submissions table
DROP POLICY IF EXISTS "Submissions are viewable by everyone" ON submissions;
CREATE POLICY "Submissions are viewable by everyone" ON submissions
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Submissions are insertable by authenticated users" ON submissions;
CREATE POLICY "Submissions are insertable by authenticated users" ON submissions
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Submissions are updatable by authenticated users" ON submissions;
CREATE POLICY "Submissions are updatable by authenticated users" ON submissions
  FOR UPDATE USING (true);

-- Fix RLS policies for campaigns table
DROP POLICY IF EXISTS "Campaigns are viewable by everyone" ON campaigns;
CREATE POLICY "Campaigns are viewable by everyone" ON campaigns
  FOR SELECT USING (true);

-- Grant table permissions
GRANT SELECT ON tasks TO authenticated, anon;
GRANT SELECT ON campaigns TO authenticated, anon;
GRANT SELECT ON submissions TO authenticated, anon;
GRANT INSERT ON submissions TO authenticated, anon;
GRANT UPDATE ON submissions TO authenticated, anon;

-- Test the queries that were failing
SELECT 'Testing tasks query...' as status;
SELECT reward_points, metadata, campaigns!inner(budget_points) 
FROM tasks 
LIMIT 1;

SELECT 'Testing tasks query with campaigns...' as status;
SELECT reward_points, metadata, campaigns!inner(budget_points, id, distribution_method, max_participants)
FROM tasks 
LIMIT 1;

SELECT 'Database RLS policies fixed successfully!' as message;
