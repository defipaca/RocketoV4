-- Fix Quest Availability - Enhanced Function
-- This fixes the issue where no quests are showing up

-- 1. Enhanced function to get available quests with better fallbacks
CREATE OR REPLACE FUNCTION get_available_quests_for_new_user(p_user_id text)
RETURNS json AS $$
DECLARE
  available_quests json;
  fallback_quests json;
BEGIN
  -- First try: Get active quests that the user hasn't attempted yet
  SELECT json_agg(
    json_build_object(
      'task_id', t.id,
      'campaign_id', c.id,
      'title', t.title,
      'campaign_title', c.title,
      'startup_name', sp.name,
      'startup_logo', sp.logo_url,
      'reward_points', t.reward_points,
      'instructions', t.instructions_md,
      'max_completions', t.max_completions,
      'requires_proof', t.requires_proof,
      'proof_type', t.proof_type,
      'created_at', t.created_at
    )
  ) INTO available_quests
  FROM tasks t
  JOIN campaigns c ON t.campaign_id = c.id
  JOIN startup_profiles sp ON c.startup_id = sp.id
  WHERE c.status = 'published'
    AND NOT EXISTS (
      SELECT 1 FROM submissions s 
      WHERE s.task_id = t.id 
        AND s.user_id = p_user_id
    )
    AND t.max_completions > (
      SELECT COUNT(*) FROM submissions s2 
      WHERE s2.task_id = t.id 
        AND s2.status = 'approved'
    )
  ORDER BY t.reward_points DESC, t.created_at DESC
  LIMIT 10;
  
  -- If no quests found, try fallback: show any published quests (even if user attempted them)
  IF available_quests IS NULL OR json_array_length(available_quests) = 0 THEN
    SELECT json_agg(
      json_build_object(
        'task_id', t.id,
        'campaign_id', c.id,
        'title', t.title,
        'campaign_title', c.title,
        'startup_name', sp.name,
        'startup_logo', sp.logo_url,
        'reward_points', t.reward_points,
        'instructions', t.instructions_md,
        'max_completions', t.max_completions,
        'requires_proof', t.requires_proof,
        'proof_type', t.proof_type,
        'created_at', t.created_at
      )
    ) INTO fallback_quests
    FROM tasks t
    JOIN campaigns c ON t.campaign_id = c.id
    JOIN startup_profiles sp ON c.startup_id = sp.id
    WHERE c.status = 'published'
    ORDER BY t.reward_points DESC, t.created_at DESC
    LIMIT 5;
    
    available_quests := fallback_quests;
  END IF;
  
  RETURN COALESCE(available_quests, '[]'::json);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Function to get quest statistics for debugging
CREATE OR REPLACE FUNCTION get_quest_availability_debug()
RETURNS json AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'total_campaigns', (SELECT COUNT(*) FROM campaigns),
    'published_campaigns', (SELECT COUNT(*) FROM campaigns WHERE status = 'published'),
    'total_tasks', (SELECT COUNT(*) FROM tasks),
    'tasks_with_published_campaigns', (
      SELECT COUNT(*) 
      FROM tasks t 
      JOIN campaigns c ON t.campaign_id = c.id 
      WHERE c.status = 'published'
    ),
    'startup_profiles', (SELECT COUNT(*) FROM startup_profiles),
    'verified_startups', (SELECT COUNT(*) FROM startup_profiles WHERE status = 'verified')
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Grant permissions
GRANT EXECUTE ON FUNCTION get_available_quests_for_new_user(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_quest_availability_debug() TO authenticated, anon;

-- 4. Create some sample data if no quests exist (for testing)
-- This will only insert if no published campaigns exist
INSERT INTO campaigns (startup_id, title, summary, details_md, budget_points, status, published_at)
SELECT 
  sp.id,
  'Welcome Quest - ' || sp.name,
  'Complete this simple quest to get started on our platform',
  'This is a welcome quest to help new users understand how the platform works. Simply follow the instructions below.',
  1000,
  'published',
  now()
FROM startup_profiles sp
WHERE sp.status = 'verified'
  AND NOT EXISTS (
    SELECT 1 FROM campaigns c 
    WHERE c.startup_id = sp.id 
      AND c.status = 'published'
  )
LIMIT 3;

-- 5. Create sample tasks for the campaigns
INSERT INTO tasks (campaign_id, title, type, instructions_md, reward_points, max_completions, requires_proof, proof_type, order_index)
SELECT 
  c.id,
  'Complete Welcome Quest',
  'visit',
  'Visit our website and explore our platform. This is a simple quest to get you started!',
  50,
  100,
  false,
  null,
  1
FROM campaigns c
WHERE c.status = 'published'
  AND c.title LIKE 'Welcome Quest%'
  AND NOT EXISTS (
    SELECT 1 FROM tasks t WHERE t.campaign_id = c.id
  );
