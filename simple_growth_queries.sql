-- Simple Week-on-Week Growth Queries for Rocketo
-- Run these queries individually to avoid syntax issues

-- ==============================================
-- 1. USER REGISTRATION GROWTH (Simple Version)
-- ==============================================

WITH weekly_users AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_users,
    COUNT(CASE WHEN role = 'startup_verified' THEN 1 END) as new_startups
  FROM user_profiles 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
)
SELECT 
  week_start,
  new_users,
  new_startups,
  LAG(new_users) OVER (ORDER BY week_start) as prev_week_users,
  LAG(new_startups) OVER (ORDER BY week_start) as prev_week_startups,
  CASE 
    WHEN LAG(new_users) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((new_users - LAG(new_users) OVER (ORDER BY week_start))::decimal / LAG(new_users) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as user_growth_pct,
  CASE 
    WHEN LAG(new_startups) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((new_startups - LAG(new_startups) OVER (ORDER BY week_start))::decimal / LAG(new_startups) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as startup_growth_pct
FROM weekly_users
ORDER BY week_start DESC;

-- ==============================================
-- 2. CAMPAIGN GROWTH (Simple Version)
-- ==============================================

WITH weekly_campaigns AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_campaigns,
    COUNT(CASE WHEN status = 'published' THEN 1 END) as published_campaigns
  FROM campaigns 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
)
SELECT 
  week_start,
  new_campaigns,
  published_campaigns,
  LAG(new_campaigns) OVER (ORDER BY week_start) as prev_week_campaigns,
  LAG(published_campaigns) OVER (ORDER BY week_start) as prev_week_published,
  CASE 
    WHEN LAG(new_campaigns) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((new_campaigns - LAG(new_campaigns) OVER (ORDER BY week_start))::decimal / LAG(new_campaigns) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as campaign_growth_pct,
  CASE 
    WHEN LAG(published_campaigns) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((published_campaigns - LAG(published_campaigns) OVER (ORDER BY week_start))::decimal / LAG(published_campaigns) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as published_growth_pct
FROM weekly_campaigns
ORDER BY week_start DESC;

-- ==============================================
-- 3. SUBMISSION GROWTH (Simple Version)
-- ==============================================

WITH weekly_submissions AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as total_submissions,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_submissions,
    COUNT(DISTINCT user_id) as active_users
  FROM submissions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
)
SELECT 
  week_start,
  total_submissions,
  approved_submissions,
  active_users,
  LAG(total_submissions) OVER (ORDER BY week_start) as prev_week_submissions,
  LAG(approved_submissions) OVER (ORDER BY week_start) as prev_week_approved,
  LAG(active_users) OVER (ORDER BY week_start) as prev_week_active_users,
  CASE 
    WHEN LAG(total_submissions) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((total_submissions - LAG(total_submissions) OVER (ORDER BY week_start))::decimal / LAG(total_submissions) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as submission_growth_pct,
  CASE 
    WHEN LAG(approved_submissions) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((approved_submissions - LAG(approved_submissions) OVER (ORDER BY week_start))::decimal / LAG(approved_submissions) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as approved_growth_pct,
  CASE 
    WHEN LAG(active_users) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((active_users - LAG(active_users) OVER (ORDER BY week_start))::decimal / LAG(active_users) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as active_user_growth_pct
FROM weekly_submissions
ORDER BY week_start DESC;

-- ==============================================
-- 4. POINT TRANSACTION GROWTH (Simple Version)
-- ==============================================

WITH weekly_transactions AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as total_transactions,
    COUNT(CASE WHEN type = 'credit' THEN 1 END) as credit_transactions,
    COUNT(CASE WHEN type = 'debit' THEN 1 END) as debit_transactions,
    SUM(CASE WHEN type = 'credit' THEN points ELSE 0 END) as total_points_earned,
    SUM(CASE WHEN type = 'debit' THEN points ELSE 0 END) as total_points_spent,
    COUNT(DISTINCT user_id) as users_with_transactions
  FROM transactions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
)
SELECT 
  week_start,
  total_transactions,
  credit_transactions,
  debit_transactions,
  total_points_earned,
  total_points_spent,
  users_with_transactions,
  LAG(total_transactions) OVER (ORDER BY week_start) as prev_week_transactions,
  LAG(total_points_earned) OVER (ORDER BY week_start) as prev_week_points_earned,
  LAG(users_with_transactions) OVER (ORDER BY week_start) as prev_week_users,
  CASE 
    WHEN LAG(total_transactions) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((total_transactions - LAG(total_transactions) OVER (ORDER BY week_start))::decimal / LAG(total_transactions) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as transaction_growth_pct,
  CASE 
    WHEN LAG(total_points_earned) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((total_points_earned - LAG(total_points_earned) OVER (ORDER BY week_start))::decimal / LAG(total_points_earned) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as points_growth_pct,
  CASE 
    WHEN LAG(users_with_transactions) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((users_with_transactions - LAG(users_with_transactions) OVER (ORDER BY week_start))::decimal / LAG(users_with_transactions) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as user_transaction_growth_pct
FROM weekly_transactions
ORDER BY week_start DESC;

-- ==============================================
-- 5. REWARD REDEMPTION GROWTH (Simple Version)
-- ==============================================

WITH weekly_redemptions AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as total_redemptions,
    COUNT(CASE WHEN status = 'fulfilled' THEN 1 END) as fulfilled_redemptions,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_redemptions,
    SUM(points_cost) as total_points_redeemed,
    COUNT(DISTINCT user_id) as users_redeeming
  FROM redemptions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
)
SELECT 
  week_start,
  total_redemptions,
  fulfilled_redemptions,
  pending_redemptions,
  total_points_redeemed,
  users_redeeming,
  LAG(total_redemptions) OVER (ORDER BY week_start) as prev_week_redemptions,
  LAG(total_points_redeemed) OVER (ORDER BY week_start) as prev_week_points_redeemed,
  LAG(users_redeeming) OVER (ORDER BY week_start) as prev_week_users_redeeming,
  CASE 
    WHEN LAG(total_redemptions) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((total_redemptions - LAG(total_redemptions) OVER (ORDER BY week_start))::decimal / LAG(total_redemptions) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as redemption_growth_pct,
  CASE 
    WHEN LAG(total_points_redeemed) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((total_points_redeemed - LAG(total_points_redeemed) OVER (ORDER BY week_start))::decimal / LAG(total_points_redeemed) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as points_redeemed_growth_pct,
  CASE 
    WHEN LAG(users_redeeming) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((users_redeeming - LAG(users_redeeming) OVER (ORDER BY week_start))::decimal / LAG(users_redeeming) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as user_redemption_growth_pct
FROM weekly_redemptions
ORDER BY week_start DESC;

-- ==============================================
-- 6. CUMULATIVE USER GROWTH
-- ==============================================

WITH weekly_cumulative AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as weekly_new_users,
    SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('week', created_at)) as cumulative_users
  FROM user_profiles 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
)
SELECT 
  week_start,
  weekly_new_users,
  cumulative_users,
  LAG(cumulative_users) OVER (ORDER BY week_start) as prev_week_cumulative,
  CASE 
    WHEN LAG(cumulative_users) OVER (ORDER BY week_start) > 0 THEN 
      ROUND(((cumulative_users - LAG(cumulative_users) OVER (ORDER BY week_start))::decimal / LAG(cumulative_users) OVER (ORDER BY week_start) * 100), 2)
    ELSE NULL 
  END as cumulative_growth_pct
FROM weekly_cumulative
ORDER BY week_start DESC;
