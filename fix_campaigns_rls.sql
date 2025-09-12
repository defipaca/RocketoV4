-- Fix RLS policies for campaigns table to allow beta mode
-- Run this in your Supabase SQL Editor

-- Drop existing policies
DROP POLICY IF EXISTS "Startup owners can manage own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Everyone can read published campaigns" ON campaigns;
DROP POLICY IF EXISTS "Admins can read all campaigns" ON campaigns;

-- Create more permissive policies for beta mode
CREATE POLICY "Beta mode: Allow campaign creation" ON campaigns
  FOR INSERT TO public
  WITH CHECK (true); -- Allow all inserts in beta mode

CREATE POLICY "Beta mode: Allow campaign updates" ON campaigns
  FOR UPDATE TO public
  USING (true); -- Allow all updates in beta mode

CREATE POLICY "Beta mode: Allow campaign reads" ON campaigns
  FOR SELECT TO public
  USING (true); -- Allow all reads in beta mode

CREATE POLICY "Beta mode: Allow campaign deletes" ON campaigns
  FOR DELETE TO public
  USING (true); -- Allow all deletes in beta mode

-- Verify the changes
SELECT 'Campaigns RLS policies updated for beta mode' as message;

