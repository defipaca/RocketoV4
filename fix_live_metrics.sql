-- Fix Live Metrics System for Rocketo
-- This script creates all necessary functions and tables for live metrics tracking

-- 1. Drop existing function if it exists and create the rebuild_site_stats_cache function
DROP FUNCTION IF EXISTS rebuild_site_stats_cache();
CREATE OR REPLACE FUNCTION rebuild_site_stats_cache()
RETURNS void AS $$
DECLARE
  total_members_count integer;
  active_campaigns_count integer;
  verified_startups_count integer;
  total_rewards_paid_count integer;
BEGIN
  -- Count total community members (user_profiles with role 'community')
  SELECT COUNT(*) INTO total_members_count
  FROM user_profiles 
  WHERE role = 'community';
  
  -- Count active campaigns (status = 'published')
  SELECT COUNT(*) INTO active_campaigns_count
  FROM campaigns 
  WHERE status = 'published';
  
  -- Count verified startups
  SELECT COUNT(*) INTO verified_startups_count
  FROM startup_profiles 
  WHERE status = 'verified';
  
  -- Count total points awarded (sum of all credit transactions)
  SELECT COALESCE(SUM(points), 0) INTO total_rewards_paid_count
  FROM transactions 
  WHERE type = 'credit';
  
  -- Clear existing cache and insert new stats
  DELETE FROM site_stats_cache;
  
  INSERT INTO site_stats_cache (
    total_members,
    active_campaigns,
    verified_startups,
    total_rewards_paid,
    updated_at
  ) VALUES (
    total_members_count,
    active_campaigns_count,
    verified_startups_count,
    total_rewards_paid_count,
    now()
  );
  
  RAISE NOTICE 'Site stats cache rebuilt: % members, % campaigns, % startups, % points', 
    total_members_count, active_campaigns_count, verified_startups_count, total_rewards_paid_count;
END;
$$ LANGUAGE plpgsql;

-- 2. Drop existing function if it exists and create function to get live quest completion stats
DROP FUNCTION IF EXISTS get_quest_completion_stats();
CREATE OR REPLACE FUNCTION get_quest_completion_stats()
RETURNS TABLE (
  total_quests integer,
  completed_quests integer,
  pending_quests integer,
  total_participants integer,
  completion_rate numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT t.id)::integer as total_quests,
    COUNT(DISTINCT CASE WHEN s.status = 'approved' THEN s.id END)::integer as completed_quests,
    COUNT(DISTINCT CASE WHEN s.status = 'pending' THEN s.id END)::integer as pending_quests,
    COUNT(DISTINCT s.user_id)::integer as total_participants,
    CASE 
      WHEN COUNT(DISTINCT t.id) > 0 THEN 
        ROUND((COUNT(DISTINCT CASE WHEN s.status = 'approved' THEN s.id END)::numeric / COUNT(DISTINCT t.id)::numeric) * 100, 2)
      ELSE 0 
    END as completion_rate
  FROM tasks t
  LEFT JOIN submissions s ON t.id = s.task_id;
END;
$$ LANGUAGE plpgsql;

-- 3. Drop existing function if it exists and create function to get live points transfer stats
DROP FUNCTION IF EXISTS get_points_transfer_stats();
CREATE OR REPLACE FUNCTION get_points_transfer_stats()
RETURNS TABLE (
  total_points_awarded integer,
  total_points_spent integer,
  total_transactions integer,
  avg_points_per_transaction numeric,
  top_earners jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(CASE WHEN type = 'credit' THEN points ELSE 0 END), 0)::integer as total_points_awarded,
    COALESCE(SUM(CASE WHEN type = 'debit' THEN points ELSE 0 END), 0)::integer as total_points_spent,
    COUNT(*)::integer as total_transactions,
    CASE 
      WHEN COUNT(*) > 0 THEN ROUND(AVG(points), 2)
      ELSE 0 
    END as avg_points_per_transaction,
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'user_id', user_id,
          'total_earned', total_earned
        )
      )
      FROM (
        SELECT 
          user_id,
          SUM(points) as total_earned
        FROM transactions 
        WHERE type = 'credit'
        GROUP BY user_id
        ORDER BY total_earned DESC
        LIMIT 5
      ) top_earners
    ) as top_earners
  FROM transactions;
END;
$$ LANGUAGE plpgsql;

-- 4. Drop existing function if it exists and create function to get campaign performance stats
DROP FUNCTION IF EXISTS get_campaign_performance_stats();
CREATE OR REPLACE FUNCTION get_campaign_performance_stats()
RETURNS TABLE (
  total_campaigns integer,
  active_campaigns integer,
  completed_campaigns integer,
  total_budget_allocated integer,
  total_budget_spent integer,
  avg_campaign_budget numeric,
  top_performing_campaigns jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::integer as total_campaigns,
    COUNT(CASE WHEN status = 'published' THEN 1 END)::integer as active_campaigns,
    COUNT(CASE WHEN status = 'closed' THEN 1 END)::integer as completed_campaigns,
    COALESCE(SUM(budget_points), 0)::integer as total_budget_allocated,
    COALESCE((
      SELECT SUM(t.reward_points)
      FROM tasks t
      JOIN submissions s ON t.id = s.task_id
      WHERE s.status = 'approved' AND t.campaign_id = c.id
    ), 0)::integer as total_budget_spent,
    CASE 
      WHEN COUNT(*) > 0 THEN ROUND(AVG(budget_points), 2)
      ELSE 0 
    END as avg_campaign_budget,
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'campaign_id', campaign_id,
          'title', title,
          'completions', completions,
          'completion_rate', completion_rate
        )
      )
      FROM (
        SELECT 
          c.id as campaign_id,
          c.title,
          COUNT(s.id) as completions,
          CASE 
            WHEN COUNT(t.id) > 0 THEN ROUND((COUNT(s.id)::numeric / COUNT(t.id)::numeric) * 100, 2)
            ELSE 0 
          END as completion_rate
        FROM campaigns c
        LEFT JOIN tasks t ON c.id = t.campaign_id
        LEFT JOIN submissions s ON t.id = s.task_id AND s.status = 'approved'
        GROUP BY c.id, c.title
        ORDER BY completions DESC
        LIMIT 5
      ) top_campaigns
    ) as top_performing_campaigns
  FROM campaigns c;
END;
$$ LANGUAGE plpgsql;

-- 5. Drop existing function if it exists and create trigger to auto-update site stats cache when relevant data changes
DROP FUNCTION IF EXISTS trigger_rebuild_site_stats();
CREATE OR REPLACE FUNCTION trigger_rebuild_site_stats()
RETURNS trigger AS $$
BEGIN
  -- Rebuild cache asynchronously (don't block the main operation)
  PERFORM pg_notify('rebuild_site_stats', '');
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers for auto-updating stats
DROP TRIGGER IF EXISTS trigger_user_profiles_stats ON user_profiles;
CREATE TRIGGER trigger_user_profiles_stats
  AFTER INSERT OR UPDATE OR DELETE ON user_profiles
  FOR EACH STATEMENT EXECUTE FUNCTION trigger_rebuild_site_stats();

DROP TRIGGER IF EXISTS trigger_campaigns_stats ON campaigns;
CREATE TRIGGER trigger_campaigns_stats
  AFTER INSERT OR UPDATE OR DELETE ON campaigns
  FOR EACH STATEMENT EXECUTE FUNCTION trigger_rebuild_site_stats();

DROP TRIGGER IF EXISTS trigger_startup_profiles_stats ON startup_profiles;
CREATE TRIGGER trigger_startup_profiles_stats
  AFTER INSERT OR UPDATE OR DELETE ON startup_profiles
  FOR EACH STATEMENT EXECUTE FUNCTION trigger_rebuild_site_stats();

DROP TRIGGER IF EXISTS trigger_transactions_stats ON transactions;
CREATE TRIGGER trigger_transactions_stats
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH STATEMENT EXECUTE FUNCTION trigger_rebuild_site_stats();

-- 6. Initial population of site stats cache
SELECT rebuild_site_stats_cache();

-- 7. Grant necessary permissions
GRANT EXECUTE ON FUNCTION rebuild_site_stats_cache() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_quest_completion_stats() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_points_transfer_stats() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_campaign_performance_stats() TO anon, authenticated;

-- 8. Verify the functions work
SELECT 'Site Stats Cache' as test_name, * FROM site_stats_cache;
SELECT 'Quest Completion Stats' as test_name, * FROM get_quest_completion_stats();
SELECT 'Points Transfer Stats' as test_name, * FROM get_points_transfer_stats();
SELECT 'Campaign Performance Stats' as test_name, * FROM get_campaign_performance_stats();
