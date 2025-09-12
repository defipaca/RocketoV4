-- Fix wallets RLS issue for beta testing
-- This script disables RLS on wallets and transactions tables

-- Disable RLS on wallets table
ALTER TABLE wallets DISABLE ROW LEVEL SECURITY;

-- Disable RLS on transactions table  
ALTER TABLE transactions DISABLE ROW LEVEL SECURITY;

-- Disable RLS on redemptions table
ALTER TABLE redemptions DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('wallets', 'transactions', 'redemptions')
AND schemaname = 'public';

-- Show current policies (should be empty after disabling RLS)
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename IN ('wallets', 'transactions', 'redemptions')
AND schemaname = 'public';
