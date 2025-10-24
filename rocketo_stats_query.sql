-- ===== Rocketo Platform Stats Query =====
-- Adapted for Supabase schema with proper table mappings
-- Run this in your Supabase SQL editor

WITH
params AS (
  SELECT
    -- Change these if your "launch" date differs
    DATE '2024-06-01'::date    AS launch_date,  -- Adjust to your actual launch date
    now()::date                AS today,
    now()::date - INTERVAL '30 days' AS d30
),

-- Users & signups (using user_profiles and auth.users)
u AS (
  SELECT
    COUNT(*) FILTER (WHERE up.role = 'community')                                         AS waitlist_count,  -- Community users as "waitlist"
    COUNT(*) FILTER (WHERE up.role IN ('startup_unverified', 'startup_verified', 'admin')) AS registered_users_total,
    COUNT(*) FILTER (WHERE up.created_at::date >= (SELECT d30 FROM params)
                     AND up.role IN ('startup_unverified', 'startup_verified', 'admin')) AS registered_users_30d
  FROM user_profiles up
),

-- Alternative: Count all auth.users (might match your live counter better)
u_auth AS (
  SELECT
    0 AS waitlist_count,  -- No waitlist if counting all auth users
    COUNT(*) AS registered_users_total,
    COUNT(*) FILTER (WHERE created_at::date >= (SELECT d30 FROM params)) AS registered_users_30d
  FROM auth.users
),

-- Projects & campaigns (using startup_profiles and campaigns)
pq AS (
  SELECT
    COUNT(DISTINCT sp.id)                                            AS projects_total,
    COUNT(DISTINCT sp.id) FILTER (WHERE sp.created_at::date >= (SELECT d30 FROM params)) AS projects_30d
  FROM startup_profiles sp
),
q AS (
  SELECT
    COUNT(*)                                            AS quests_total,
    COUNT(*) FILTER (WHERE c.created_at::date >= (SELECT d30 FROM params)) AS quests_30d
  FROM campaigns c
),

-- Completions (approved submissions)
subs AS (
  SELECT
    COUNT(*) FILTER (WHERE s.status = 'approved') AS completions_total,
    COUNT(DISTINCT s.user_id) FILTER (WHERE s.status = 'approved') AS users_who_completed,
    COUNT(*) FILTER (WHERE s.status = 'approved'
                     AND s.created_at::date >= (SELECT d30 FROM params)) AS completions_30d
  FROM submissions s
),

-- "Completion rate" = % of registered users who completed ≥1 quest (lifetime + 30d)
completion_rates AS (
  SELECT
    CASE WHEN u.registered_users_total > 0
      THEN ROUND(100.0 * subs.users_who_completed / u.registered_users_total, 1) ELSE 0 END AS completion_rate_pct
  FROM u, subs
),

-- Power users: users with ≥7 approved submissions within any rolling 7-day window
power_users AS (
  SELECT COUNT(DISTINCT user_id) AS power_users_count
  FROM (
    SELECT
      s.user_id,
      s.created_at::date,
      COUNT(*) OVER (
        PARTITION BY s.user_id
        ORDER BY s.created_at
        RANGE BETWEEN INTERVAL '7 days' PRECEDING AND CURRENT ROW
      ) AS submissions_in_7d
    FROM submissions s
    WHERE s.status = 'approved'
  ) z
  WHERE z.submissions_in_7d >= 7
),

-- Weekly signups & WoW growth since launch
weekly AS (
  SELECT
    date_trunc('week', up.created_at)::date AS wk,
    COUNT(*) FILTER (WHERE up.role IN ('startup_unverified', 'startup_verified', 'admin')) AS reg_users
  FROM user_profiles up, params
  WHERE up.created_at::date >= (SELECT launch_date FROM params)
  GROUP BY 1
  ORDER BY 1
),
wow AS (
  SELECT
    wk,
    reg_users,
    LAG(reg_users) OVER (ORDER BY wk)                                             AS prev,
    CASE WHEN LAG(reg_users) OVER (ORDER BY wk) > 0
         THEN ROUND(100.0 * (reg_users - LAG(reg_users) OVER (ORDER BY wk)) / LAG(reg_users) OVER (ORDER BY wk), 1)
         ELSE NULL END                                                             AS wow_growth_pct
  FROM weekly
),
wow_stats AS (
  SELECT
    MAX(wow_growth_pct)                                                            AS peak_wow_pct,
    ROUND(AVG(wow_growth_pct) FILTER (WHERE wk >= (SELECT today FROM params) - INTERVAL '28 days'), 1)
                                                                                   AS stabilized_wow_pct_28d
  FROM wow
),

-- Very simple 7-day "activation retention": % of new users who submit a second approved quest within 7 days of their first
first_submission AS (
  SELECT user_id, MIN(created_at) AS first_ts
  FROM submissions
  WHERE status = 'approved'
  GROUP BY 1
),
second_within_7d AS (
  SELECT COUNT(*) AS cnt
  FROM submissions s
  JOIN first_submission f ON f.user_id = s.user_id
  WHERE s.status = 'approved'
    AND s.created_at > f.first_ts
    AND s.created_at <= f.first_ts + INTERVAL '7 days'
),
retention AS (
  SELECT
    (SELECT COUNT(*) FROM first_submission)                                    AS cohort_first_submitters,
    (SELECT cnt FROM second_within_7d)                                         AS cohort_retained_7d,
    CASE WHEN (SELECT COUNT(*) FROM first_submission) > 0
      THEN ROUND(100.0 * (SELECT cnt FROM second_within_7d) /
                 (SELECT COUNT(*) FROM first_submission), 1)
      ELSE 0 END                                                               AS retained_7d_pct
),

-- Monetization signals (using transactions and wallets)
money AS (
  SELECT
    COALESCE(SUM(CASE WHEN t.type = 'credit' THEN t.points END)/100.0, 0) AS subscription_usd,  -- Points as proxy for subscription value
    COALESCE(SUM(w.cash_cents)/100.0, 0) AS cashpots_funded_usd,  -- Cash in wallets
    COALESCE(SUM(CASE WHEN t.type = 'debit' THEN t.points END)/100.0, 0) AS payouts_usd,  -- Points spent as proxy for payouts
    COUNT(DISTINCT CASE WHEN w.cash_cents > 0 THEN w.user_id END) AS paying_founders  -- Users with cash
  FROM transactions t
  FULL OUTER JOIN wallets w ON t.user_id = w.user_id
)

-- Show both counting approaches for comparison
SELECT
  'PROFILE_BASED' as counting_method,
  u.waitlist_count,
  u.registered_users_total, u.registered_users_30d,
  pq.projects_total, pq.projects_30d,
  q.quests_total,  q.quests_30d,
  subs.completions_total, subs.completions_30d,
  completion_rates.completion_rate_pct,
  power_users.power_users_count,
  wow_stats.peak_wow_pct,
  wow_stats.stabilized_wow_pct_28d,
  retention.cohort_first_submitters, retention.cohort_retained_7d, retention.retained_7d_pct,
  money.subscription_usd, money.cashpots_funded_usd, money.payouts_usd, money.paying_founders
FROM u, pq, q, subs, completion_rates, power_users, wow_stats, retention, money

UNION ALL

SELECT
  'AUTH_USERS_BASED' as counting_method,
  u_auth.waitlist_count,
  u_auth.registered_users_total, u_auth.registered_users_30d,
  pq.projects_total, pq.projects_30d,
  q.quests_total,  q.quests_30d,
  subs.completions_total, subs.completions_30d,
  completion_rates.completion_rate_pct,
  power_users.power_users_count,
  wow_stats.peak_wow_pct,
  wow_stats.stabilized_wow_pct_28d,
  retention.cohort_first_submitters, retention.cohort_retained_7d, retention.retained_7d_pct,
  money.subscription_usd, money.cashpots_funded_usd, money.payouts_usd, money.paying_founders
FROM u_auth, pq, q, subs, completion_rates, power_users, wow_stats, retention, money;
