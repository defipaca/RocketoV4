-- Test wallet debug queries
-- Run this in your Supabase SQL Editor to debug wallet issues

-- Check if wallets table exists and has data
SELECT 'Wallets table check' as test_name, COUNT(*) as count FROM wallets;

-- Check if transactions table exists and has data
SELECT 'Transactions table check' as test_name, COUNT(*) as count FROM transactions;

-- Check if rewards table exists and has data
SELECT 'Rewards table check' as test_name, COUNT(*) as count FROM rewards;

-- Check table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'wallets' 
ORDER BY ordinal_position;

-- Test inserting a sample wallet (replace with actual user ID)
-- INSERT INTO wallets (user_id, points, lifetime_points, cash_cents) 
-- VALUES ('test_user_123', 100, 100, 0)
-- ON CONFLICT (user_id) DO NOTHING;

-- Check if any wallets exist
SELECT user_id, points, lifetime_points, cash_cents, updated_at 
FROM wallets 
LIMIT 5;
