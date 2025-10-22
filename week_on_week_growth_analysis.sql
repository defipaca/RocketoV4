-- Week-on-Week Growth Analysis for Rocketo
-- This file contains comprehensive SQL queries to analyze growth metrics

-- ==============================================
-- 1. USER REGISTRATION GROWTH (Week-over-Week)
-- ==============================================

WITH weekly_user_registrations AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_users,
    COUNT(CASE WHEN role = 'startup_verified' THEN 1 END) as new_verified_startups,
    COUNT(CASE WHEN role = 'community' THEN 1 END) as new_community_members
  FROM user_profiles 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
),
weekly_growth AS (
  SELECT 
    week_start,
    new_users,
    new_verified_startups,
    new_community_members,
    LAG(new_users) OVER (ORDER BY week_start) as prev_week_users,
    LAG(new_verified_startups) OVER (ORDER BY week_start) as prev_week_startups,
    LAG(new_community_members) OVER (ORDER BY week_start) as prev_week_community
  FROM weekly_user_registrations
)
SELECT 
  week_start,
  new_users,
  new_verified_startups,
  new_community_members,
  prev_week_users,
  CASE 
    WHEN prev_week_users > 0 THEN 
      ROUND(((new_users - prev_week_users)::decimal / prev_week_users * 100), 2)
    ELSE NULL 
  END as user_growth_pct,
  CASE 
    WHEN prev_week_startups > 0 THEN 
      ROUND(((new_verified_startups - prev_week_startups)::decimal / prev_week_startups * 100), 2)
    ELSE NULL 
  END as startup_growth_pct,
  CASE 
    WHEN prev_week_community > 0 THEN 
      ROUND(((new_community_members - prev_week_community)::decimal / prev_week_community * 100), 2)
    ELSE NULL 
  END as community_growth_pct
FROM weekly_growth
ORDER BY week_start DESC;

-- ==============================================
-- 2. CAMPAIGN ACTIVITY GROWTH
-- ==============================================

WITH weekly_campaign_activity AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_campaigns,
    COUNT(CASE WHEN status = 'published' THEN 1 END) as published_campaigns,
    COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft_campaigns
  FROM campaigns 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
),
weekly_campaign_growth AS (
  SELECT 
    week_start,
    new_campaigns,
    published_campaigns,
    draft_campaigns,
    LAG(new_campaigns) OVER (ORDER BY week_start) as prev_week_campaigns,
    LAG(published_campaigns) OVER (ORDER BY week_start) as prev_week_published
  FROM weekly_campaign_activity
)
SELECT 
  week_start,
  new_campaigns,
  published_campaigns,
  draft_campaigns,
  prev_week_campaigns,
  CASE 
    WHEN prev_week_campaigns > 0 THEN 
      ROUND(((new_campaigns - prev_week_campaigns)::decimal / prev_week_campaigns * 100), 2)
    ELSE NULL 
  END as campaign_growth_pct,
  CASE 
    WHEN prev_week_published > 0 THEN 
      ROUND(((published_campaigns - prev_week_published)::decimal / prev_week_published * 100), 2)
    ELSE NULL 
  END as published_growth_pct
FROM weekly_campaign_growth
ORDER BY week_start DESC;

-- ==============================================
-- 3. TASK SUBMISSION GROWTH
-- ==============================================

WITH weekly_submissions AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as total_submissions,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_submissions,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_submissions,
    COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_submissions,
    COUNT(DISTINCT user_id) as active_users
  FROM submissions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week_start
),
weekly_submission_growth AS (
  SELECT 
    week_start,
    total_submissions,
    approved_submissions,
    pending_submissions,
    rejected_submissions,
    active_users,
    LAG(total_submissions) OVER (ORDER BY week_start) as prev_week_submissions,
    LAG(approved_submissions) OVER (ORDER BY week_start) as prev_week_approved,
    LAG(active_users) OVER (ORDER BY week_start) as prev_week_active_users
  FROM weekly_submissions
)
SELECT 
  week_start,
  total_submissions,
  approved_submissions,
  pending_submissions,
  rejected_submissions,
  active_users,
  prev_week_submissions,
  prev_week_approved,
  prev_week_active_users,
  CASE 
    WHEN prev_week_submissions > 0 THEN 
      ROUND(((total_submissions - prev_week_submissions)::decimal / prev_week_submissions * 100), 2)
    ELSE NULL 
  END as submission_growth_pct,
  CASE 
    WHEN prev_week_approved > 0 THEN 
      ROUND(((approved_submissions - prev_week_approved)::decimal / prev_week_approved * 100), 2)
    ELSE NULL 
  END as approved_growth_pct,
  CASE 
    WHEN prev_week_active_users > 0 THEN 
      ROUND(((active_users - prev_week_active_users)::decimal / prev_week_active_users * 100), 2)
    ELSE NULL 
  END as active_user_growth_pct
FROM weekly_submission_growth
ORDER BY week_start DESC;

-- ==============================================
-- 4. POINT TRANSACTION GROWTH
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
),
weekly_transaction_growth AS (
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
    LAG(users_with_transactions) OVER (ORDER BY week_start) as prev_week_users
  FROM weekly_transactions
)
SELECT 
  week_start,
  total_transactions,
  credit_transactions,
  debit_transactions,
  total_points_earned,
  total_points_spent,
  users_with_transactions,
  prev_week_transactions,
  prev_week_points_earned,
  prev_week_users,
  CASE 
    WHEN prev_week_transactions > 0 THEN 
      ROUND(((total_transactions - prev_week_transactions)::decimal / prev_week_transactions * 100), 2)
    ELSE NULL 
  END as transaction_growth_pct,
  CASE 
    WHEN prev_week_points_earned > 0 THEN 
      ROUND(((total_points_earned - prev_week_points_earned)::decimal / prev_week_points_earned * 100), 2)
    ELSE NULL 
  END as points_growth_pct,
  CASE 
    WHEN prev_week_users > 0 THEN 
      ROUND(((users_with_transactions - prev_week_users)::decimal / prev_week_users * 100), 2)
    ELSE NULL 
  END as user_transaction_growth_pct
FROM weekly_transaction_growth
ORDER BY week_start DESC;

-- ==============================================
-- 5. REWARD REDEMPTION GROWTH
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
),
weekly_redemption_growth AS (
  SELECT 
    week_start,
    total_redemptions,
    fulfilled_redemptions,
    pending_redemptions,
    total_points_redeemed,
    users_redeeming,
    LAG(total_redemptions) OVER (ORDER BY week_start) as prev_week_redemptions,
    LAG(total_points_redeemed) OVER (ORDER BY week_start) as prev_week_points_redeemed,
    LAG(users_redeeming) OVER (ORDER BY week_start) as prev_week_users_redeeming
  FROM weekly_redemptions
)
SELECT 
  week_start,
  total_redemptions,
  fulfilled_redemptions,
  pending_redemptions,
  total_points_redeemed,
  users_redeeming,
  prev_week_redemptions,
  prev_week_points_redeemed,
  prev_week_users_redeeming,
  CASE 
    WHEN prev_week_redemptions > 0 THEN 
      ROUND(((total_redemptions - prev_week_redemptions)::decimal / prev_week_redemptions * 100), 2)
    ELSE NULL 
  END as redemption_growth_pct,
  CASE 
    WHEN prev_week_points_redeemed > 0 THEN 
      ROUND(((total_points_redeemed - prev_week_points_redeemed)::decimal / prev_week_points_redeemed * 100), 2)
    ELSE NULL 
  END as points_redeemed_growth_pct,
  CASE 
    WHEN prev_week_users_redeeming > 0 THEN 
      ROUND(((users_redeeming - prev_week_users_redeeming)::decimal / prev_week_users_redeeming * 100), 2)
    ELSE NULL 
  END as user_redemption_growth_pct
FROM weekly_redemption_growth
ORDER BY week_start DESC;

-- ==============================================
-- 6. COMPREHENSIVE WEEKLY GROWTH SUMMARY
-- ==============================================

WITH weekly_user_metrics AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_users,
    COUNT(CASE WHEN role = 'startup_verified' THEN 1 END) as new_startups
  FROM user_profiles 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
),
weekly_campaign_metrics AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_campaigns,
    COUNT(CASE WHEN status = 'published' THEN 1 END) as published_campaigns
  FROM campaigns 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
),
weekly_submission_metrics AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_submissions,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_submissions,
    COUNT(DISTINCT user_id) as active_users
  FROM submissions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
),
weekly_transaction_metrics AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_transactions,
    SUM(CASE WHEN type = 'credit' THEN points ELSE 0 END) as points_earned
  FROM transactions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
),
weekly_redemption_metrics AS (
  SELECT 
    DATE_TRUNC('week', created_at) as week_start,
    COUNT(*) as new_redemptions,
    SUM(points_cost) as points_redeemed
  FROM redemptions 
  WHERE created_at >= NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
),
weekly_metrics AS (
  SELECT 
    COALESCE(u.week_start, c.week_start, s.week_start, t.week_start, r.week_start) as week_start,
    COALESCE(u.new_users, 0) as new_users,
    COALESCE(u.new_startups, 0) as new_startups,
    COALESCE(c.new_campaigns, 0) as new_campaigns,
    COALESCE(c.published_campaigns, 0) as published_campaigns,
    COALESCE(s.new_submissions, 0) as new_submissions,
    COALESCE(s.approved_submissions, 0) as approved_submissions,
    COALESCE(s.active_users, 0) as active_users,
    COALESCE(t.new_transactions, 0) as new_transactions,
    COALESCE(t.points_earned, 0) as points_earned,
    COALESCE(r.new_redemptions, 0) as new_redemptions,
    COALESCE(r.points_redeemed, 0) as points_redeemed
  FROM weekly_user_metrics u
  FULL OUTER JOIN weekly_campaign_metrics c ON u.week_start = c.week_start
  FULL OUTER JOIN weekly_submission_metrics s ON COALESCE(u.week_start, c.week_start) = s.week_start
  FULL OUTER JOIN weekly_transaction_metrics t ON COALESCE(u.week_start, c.week_start, s.week_start) = t.week_start
  FULL OUTER JOIN weekly_redemption_metrics r ON COALESCE(u.week_start, c.week_start, s.week_start, t.week_start) = r.week_start
),
weekly_growth_summary AS (
  SELECT 
    week_start,
    new_users,
    new_startups,
    new_campaigns,
    published_campaigns,
    new_submissions,
    approved_submissions,
    active_users,
    new_transactions,
    points_earned,
    new_redemptions,
    points_redeemed,
    LAG(new_users) OVER (ORDER BY week_start) as prev_week_users,
    LAG(new_startups) OVER (ORDER BY week_start) as prev_week_startups,
    LAG(new_campaigns) OVER (ORDER BY week_start) as prev_week_campaigns,
    LAG(published_campaigns) OVER (ORDER BY week_start) as prev_week_published,
    LAG(new_submissions) OVER (ORDER BY week_start) as prev_week_submissions,
    LAG(approved_submissions) OVER (ORDER BY week_start) as prev_week_approved,
    LAG(active_users) OVER (ORDER BY week_start) as prev_week_active_users,
    LAG(new_transactions) OVER (ORDER BY week_start) as prev_week_transactions,
    LAG(points_earned) OVER (ORDER BY week_start) as prev_week_points_earned,
    LAG(new_redemptions) OVER (ORDER BY week_start) as prev_week_redemptions,
    LAG(points_redeemed) OVER (ORDER BY week_start) as prev_week_points_redeemed
  FROM weekly_metrics
)
SELECT 
  week_start,
  -- Current week metrics
  new_users,
  new_startups,
  new_campaigns,
  published_campaigns,
  new_submissions,
  approved_submissions,
  active_users,
  new_transactions,
  points_earned,
  new_redemptions,
  points_redeemed,
  -- Growth percentages
  CASE 
    WHEN prev_week_users > 0 THEN 
      ROUND(((new_users - prev_week_users)::decimal / prev_week_users * 100), 2)
    ELSE NULL 
  END as user_growth_pct,
  CASE 
    WHEN prev_week_startups > 0 THEN 
      ROUND(((new_startups - prev_week_startups)::decimal / prev_week_startups * 100), 2)
    ELSE NULL 
  END as startup_growth_pct,
  CASE 
    WHEN prev_week_campaigns > 0 THEN 
      ROUND(((new_campaigns - prev_week_campaigns)::decimal / prev_week_campaigns * 100), 2)
    ELSE NULL 
  END as campaign_growth_pct,
  CASE 
    WHEN prev_week_published > 0 THEN 
      ROUND(((published_campaigns - prev_week_published)::decimal / prev_week_published * 100), 2)
    ELSE NULL 
  END as published_growth_pct,
  CASE 
    WHEN prev_week_submissions > 0 THEN 
      ROUND(((new_submissions - prev_week_submissions)::decimal / prev_week_submissions * 100), 2)
    ELSE NULL 
  END as submission_growth_pct,
  CASE 
    WHEN prev_week_approved > 0 THEN 
      ROUND(((approved_submissions - prev_week_approved)::decimal / prev_week_approved * 100), 2)
    ELSE NULL 
  END as approved_growth_pct,
  CASE 
    WHEN prev_week_active_users > 0 THEN 
      ROUND(((active_users - prev_week_active_users)::decimal / prev_week_active_users * 100), 2)
    ELSE NULL 
  END as active_user_growth_pct,
  CASE 
    WHEN prev_week_transactions > 0 THEN 
      ROUND(((new_transactions - prev_week_transactions)::decimal / prev_week_transactions * 100), 2)
    ELSE NULL 
  END as transaction_growth_pct,
  CASE 
    WHEN prev_week_points_earned > 0 THEN 
      ROUND(((points_earned - prev_week_points_earned)::decimal / prev_week_points_earned * 100), 2)
    ELSE NULL 
  END as points_growth_pct,
  CASE 
    WHEN prev_week_redemptions > 0 THEN 
      ROUND(((new_redemptions - prev_week_redemptions)::decimal / prev_week_redemptions * 100), 2)
    ELSE NULL 
  END as redemption_growth_pct,
  CASE 
    WHEN prev_week_points_redeemed > 0 THEN 
      ROUND(((points_redeemed - prev_week_points_redeemed)::decimal / prev_week_points_redeemed * 100), 2)
    ELSE NULL 
  END as points_redeemed_growth_pct
FROM weekly_growth_summary
ORDER BY week_start DESC;

-- ==============================================
-- 7. CUMULATIVE GROWTH OVER TIME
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

-- ==============================================
-- 8. MONTHLY GROWTH COMPARISON (Alternative View)
-- ==============================================

WITH monthly_metrics AS (
  SELECT 
    DATE_TRUNC('month', created_at) as month_start,
    COUNT(*) as new_users,
    COUNT(CASE WHEN role = 'startup_verified' THEN 1 END) as new_startups
  FROM user_profiles 
  WHERE created_at >= NOW() - INTERVAL '6 months'
  GROUP BY DATE_TRUNC('month', created_at)
  ORDER BY month_start
),
monthly_growth AS (
  SELECT 
    month_start,
    new_users,
    new_startups,
    LAG(new_users) OVER (ORDER BY month_start) as prev_month_users,
    LAG(new_startups) OVER (ORDER BY month_start) as prev_month_startups
  FROM monthly_metrics
)
SELECT 
  month_start,
  new_users,
  new_startups,
  prev_month_users,
  prev_month_startups,
  CASE 
    WHEN prev_month_users > 0 THEN 
      ROUND(((new_users - prev_month_users)::decimal / prev_month_users * 100), 2)
    ELSE NULL 
  END as user_growth_pct,
  CASE 
    WHEN prev_month_startups > 0 THEN 
      ROUND(((new_startups - prev_month_startups)::decimal / prev_month_startups * 100), 2)
    ELSE NULL 
  END as startup_growth_pct
FROM monthly_growth
ORDER BY month_start DESC;
