-- Check Beta Limits Status
-- This script helps debug why beta limits aren't working

-- 1. Check all campaigns and their startup owners
SELECT 
  'Campaigns by Startup' as check_type,
  c.id as campaign_id,
  c.title as campaign_title,
  c.budget_points,
  c.status,
  c.created_at,
  sp.name as startup_name,
  sp.owner_user_id
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
ORDER BY c.created_at DESC;

-- 2. Count campaigns per startup (should be max 1 for beta)
SELECT 
  'Campaign Count per Startup' as check_type,
  sp.name as startup_name,
  sp.owner_user_id,
  COUNT(c.id) as campaign_count,
  CASE 
    WHEN COUNT(c.id) > 1 THEN '❌ EXCEEDS BETA LIMIT'
    WHEN COUNT(c.id) = 1 THEN '✅ Within beta limit'
    ELSE 'No campaigns'
  END as beta_status
FROM startup_profiles sp
LEFT JOIN campaigns c ON sp.id = c.startup_id
GROUP BY sp.id, sp.name, sp.owner_user_id
ORDER BY campaign_count DESC;

-- 3. Check for startups with multiple campaigns (violating beta limit)
SELECT 
  'Startups Violating Beta Limit' as check_type,
  sp.name as startup_name,
  sp.owner_user_id,
  COUNT(c.id) as campaign_count,
  ARRAY_AGG(c.title) as campaign_titles,
  ARRAY_AGG(c.budget_points) as campaign_budgets
FROM startup_profiles sp
JOIN campaigns c ON sp.id = c.startup_id
GROUP BY sp.id, sp.name, sp.owner_user_id
HAVING COUNT(c.id) > 1
ORDER BY campaign_count DESC;

-- 4. Check total points used per startup
SELECT 
  'Total Points Used per Startup' as check_type,
  sp.name as startup_name,
  sp.owner_user_id,
  COUNT(c.id) as campaign_count,
  SUM(c.budget_points) as total_points_used,
  CASE 
    WHEN SUM(c.budget_points) > 500 THEN '❌ EXCEEDS 500 POINT LIMIT'
    WHEN SUM(c.budget_points) <= 500 THEN '✅ Within 500 point limit'
    ELSE 'No campaigns'
  END as points_status
FROM startup_profiles sp
LEFT JOIN campaigns c ON sp.id = c.startup_id
GROUP BY sp.id, sp.name, sp.owner_user_id
ORDER BY total_points_used DESC;

-- 5. Check recent campaign creation activity
SELECT 
  'Recent Campaign Activity' as check_type,
  c.title,
  c.budget_points,
  c.status,
  c.created_at,
  sp.name as startup_name
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
WHERE c.created_at > NOW() - INTERVAL '1 hour'
ORDER BY c.created_at DESC;
