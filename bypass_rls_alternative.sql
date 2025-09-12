-- Alternative: Create permissive policies if RLS can't be disabled
-- Run this if the force_disable_rls.sql doesn't work

-- Create super permissive policies that allow everything
CREATE POLICY "Allow all operations on campaigns" ON campaigns
  FOR ALL TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on tasks" ON tasks
  FOR ALL TO public
  USING (true)
  WITH CHECK (true);

-- Verify policies were created
SELECT 
  schemaname, 
  tablename, 
  policyname,
  permissive,
  cmd,
  roles
FROM pg_policies 
WHERE tablename IN ('campaigns', 'tasks')
ORDER BY tablename, policyname;

SELECT 'Permissive policies created!' as message;
