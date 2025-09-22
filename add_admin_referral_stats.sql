-- Add Admin Referral Statistics Functions
-- This allows admins to view comprehensive referral system metrics

-- Function to get overall referral system statistics
CREATE OR REPLACE FUNCTION get_admin_referral_stats()
RETURNS json AS $$
DECLARE
  total_codes integer;
  active_codes integer;
  total_clicks integer;
  total_successful_referrals integer;
  total_points_distributed integer;
  avg_clicks_per_code numeric;
  conversion_rate numeric;
  top_referrers json;
  recent_referrals json;
  daily_stats json;
BEGIN
  -- Get basic counts
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN is_active THEN 1 END),
    COALESCE(SUM(clicks), 0),
    COALESCE(SUM(successful_referrals), 0),
    COALESCE(SUM(total_rewards_earned), 0)
  INTO total_codes, active_codes, total_clicks, total_successful_referrals, total_points_distributed
  FROM referral_codes;
  
  -- Calculate averages and rates
  avg_clicks_per_code := CASE WHEN total_codes > 0 THEN total_clicks::numeric / total_codes ELSE 0 END;
  conversion_rate := CASE WHEN total_clicks > 0 THEN (total_successful_referrals::numeric / total_clicks * 100) ELSE 0 END;
  
  -- Get top 10 referrers
  SELECT json_agg(
    json_build_object(
      'user_id', rc.user_id,
      'username', COALESCE(up.username, 'Unknown'),
      'referral_code', rc.code,
      'clicks', rc.clicks,
      'successful_referrals', rc.successful_referrals,
      'total_points_earned', rc.total_rewards_earned
    )
  ) INTO top_referrers
  FROM (
    SELECT * FROM referral_codes 
    WHERE successful_referrals > 0 
    ORDER BY successful_referrals DESC, total_rewards_earned DESC 
    LIMIT 10
  ) rc
  LEFT JOIN user_profiles up ON rc.user_id = up.user_id;
  
  -- Get recent referrals (last 10)
  SELECT json_agg(
    json_build_object(
      'referrer_username', COALESCE(up_referrer.username, 'Unknown'),
      'referred_username', COALESCE(up_referred.username, 'Unknown'),
      'referral_code', r.referral_code,
      'points_awarded', r.referrer_reward_points + r.referred_reward_points,
      'completed_at', r.completed_at
    )
  ) INTO recent_referrals
  FROM (
    SELECT * FROM referrals 
    WHERE status = 'completed' 
    ORDER BY completed_at DESC 
    LIMIT 10
  ) r
  LEFT JOIN user_profiles up_referrer ON r.referrer_user_id = up_referrer.user_id
  LEFT JOIN user_profiles up_referred ON r.referred_user_id = up_referred.user_id;
  
  -- Get daily stats for the last 7 days
  SELECT json_agg(
    json_build_object(
      'date', date_stat,
      'new_referrals', COALESCE(referral_count, 0),
      'points_distributed', COALESCE(points_distributed, 0)
    ) ORDER BY date_stat DESC
  ) INTO daily_stats
  FROM (
    SELECT 
      date_trunc('day', generate_series(
        current_date - interval '6 days',
        current_date,
        '1 day'::interval
      )) as date_stat
  ) dates
  LEFT JOIN (
    SELECT 
      date_trunc('day', completed_at) as referral_date,
      COUNT(*) as referral_count,
      SUM(referrer_reward_points + referred_reward_points) as points_distributed
    FROM referrals 
    WHERE completed_at >= current_date - interval '6 days'
      AND status = 'completed'
    GROUP BY date_trunc('day', completed_at)
  ) stats ON dates.date_stat = stats.referral_date;
  
  -- Return comprehensive stats
  RETURN json_build_object(
    'overview', json_build_object(
      'total_referral_codes', total_codes,
      'active_codes', active_codes,
      'total_clicks', total_clicks,
      'total_successful_referrals', total_successful_referrals,
      'total_points_distributed', total_points_distributed,
      'avg_clicks_per_code', ROUND(avg_clicks_per_code, 2),
      'conversion_rate', ROUND(conversion_rate, 2)
    ),
    'top_referrers', COALESCE(top_referrers, '[]'::json),
    'recent_referrals', COALESCE(recent_referrals, '[]'::json),
    'daily_stats', COALESCE(daily_stats, '[]'::json)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get referral system health check
CREATE OR REPLACE FUNCTION get_referral_system_health()
RETURNS json AS $$
DECLARE
  users_without_codes integer;
  inactive_codes integer;
  failed_referrals integer;
  pending_referrals integer;
BEGIN
  -- Count users without referral codes
  SELECT COUNT(*) INTO users_without_codes
  FROM user_profiles up
  WHERE NOT EXISTS (
    SELECT 1 FROM referral_codes rc WHERE rc.user_id = up.user_id
  );
  
  -- Count inactive codes
  SELECT COUNT(*) INTO inactive_codes
  FROM referral_codes
  WHERE is_active = false;
  
  -- Count failed referrals (if any)
  SELECT COUNT(*) INTO failed_referrals
  FROM referrals
  WHERE status = 'expired' OR status = 'failed';
  
  -- Count pending referrals
  SELECT COUNT(*) INTO pending_referrals
  FROM referrals
  WHERE status = 'pending';
  
  RETURN json_build_object(
    'users_without_codes', users_without_codes,
    'inactive_codes', inactive_codes,
    'failed_referrals', failed_referrals,
    'pending_referrals', pending_referrals,
    'health_score', CASE 
      WHEN users_without_codes = 0 AND failed_referrals = 0 THEN 100
      WHEN users_without_codes < 5 AND failed_referrals < 5 THEN 90
      WHEN users_without_codes < 10 AND failed_referrals < 10 THEN 75
      ELSE 50
    END
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions to admin functions
GRANT EXECUTE ON FUNCTION get_admin_referral_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION get_referral_system_health() TO authenticated;
