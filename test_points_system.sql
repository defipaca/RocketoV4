-- Test Points System Functionality
-- This script tests the complete points flow from quest completion to wallet updates

-- 1. Check current wallet balances
SELECT 
  'Current Wallet Balances' as test_type,
  w.user_id,
  w.points as current_points,
  w.lifetime_points,
  w.updated_at
FROM wallets w
ORDER BY w.points DESC
LIMIT 10;

-- 2. Check recent transactions
SELECT 
  'Recent Transactions' as test_type,
  t.user_id,
  t.type,
  t.points,
  t.description,
  t.created_at
FROM transactions t
ORDER BY t.created_at DESC
LIMIT 20;

-- 3. Check quest completion counts
SELECT 
  'Quest Completion Stats' as test_type,
  c.title as quest_title,
  c.budget_points as total_budget,
  COUNT(s.id) as total_submissions,
  COUNT(CASE WHEN s.status = 'approved' THEN 1 END) as approved_submissions,
  SUM(CASE WHEN s.status = 'approved' THEN t.reward_points ELSE 0 END) as points_distributed
FROM campaigns c
LEFT JOIN tasks t ON c.id = t.campaign_id
LEFT JOIN submissions s ON t.id = s.task_id
GROUP BY c.id, c.title, c.budget_points
ORDER BY points_distributed DESC
LIMIT 10;

-- 4. Check for any orphaned transactions (transactions without corresponding wallet updates)
SELECT 
  'Orphaned Transactions Check' as test_type,
  t.user_id,
  t.type,
  t.points,
  t.description,
  t.created_at,
  w.points as current_wallet_balance
FROM transactions t
LEFT JOIN wallets w ON t.user_id = w.user_id
WHERE w.user_id IS NULL
ORDER BY t.created_at DESC
LIMIT 10;

-- 5. Check points consistency (sum of transactions should match wallet balance)
SELECT 
  'Points Consistency Check' as test_type,
  w.user_id,
  w.points as wallet_balance,
  COALESCE(SUM(CASE WHEN t.type = 'credit' THEN t.points ELSE 0 END), 0) as total_credits,
  COALESCE(SUM(CASE WHEN t.type = 'debit' THEN t.points ELSE 0 END), 0) as total_debits,
  COALESCE(SUM(CASE WHEN t.type = 'credit' THEN t.points ELSE 0 END), 0) - 
  COALESCE(SUM(CASE WHEN t.type = 'debit' THEN t.points ELSE 0 END), 0) as calculated_balance,
  w.points - (COALESCE(SUM(CASE WHEN t.type = 'credit' THEN t.points ELSE 0 END), 0) - 
  COALESCE(SUM(CASE WHEN t.type = 'debit' THEN t.points ELSE 0 END), 0)) as balance_difference
FROM wallets w
LEFT JOIN transactions t ON w.user_id = t.user_id
GROUP BY w.user_id, w.points
HAVING w.points != (COALESCE(SUM(CASE WHEN t.type = 'credit' THEN t.points ELSE 0 END), 0) - 
  COALESCE(SUM(CASE WHEN t.type = 'debit' THEN t.points ELSE 0 END), 0))
ORDER BY ABS(balance_difference) DESC
LIMIT 10;

-- 6. Check for any failed submissions that might have caused points issues
SELECT 
  'Failed Submissions Check' as test_type,
  s.id,
  s.task_id,
  s.user_id,
  s.status,
  s.created_at,
  t.reward_points
FROM submissions s
JOIN tasks t ON s.task_id = t.id
WHERE s.status = 'rejected'
ORDER BY s.created_at DESC
LIMIT 10;

-- 7. Check startup wallet balances (should have points to pay for quests)
SELECT 
  'Startup Wallet Balances' as test_type,
  sp.name as startup_name,
  sp.owner_user_id,
  w.points as startup_points,
  w.lifetime_points,
  COUNT(c.id) as total_campaigns,
  SUM(c.budget_points) as total_budget_allocated
FROM startup_profiles sp
LEFT JOIN wallets w ON sp.owner_user_id = w.user_id
LEFT JOIN campaigns c ON sp.id = c.startup_id
GROUP BY sp.id, sp.name, sp.owner_user_id, w.points, w.lifetime_points
ORDER BY w.points DESC
LIMIT 10;
