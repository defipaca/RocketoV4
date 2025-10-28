-- Fix Quest Ordering - Show Latest Quests First
-- This updates the get_available_quests_for_new_user function to prioritize latest quests

-- 1. Enhanced function to get available quests with latest-first ordering
CREATE OR REPLACE FUNCTION get_available_quests_for_new_user(p_user_id text)
RETURNS json AS $$
DECLARE
  available_quests json;
  fallback_quests json;
BEGIN
  -- First try: Get active quests that the user hasn't attempted yet, ordered by latest first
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
  ORDER BY t.created_at DESC, t.reward_points DESC  -- Latest first, then by reward points
  LIMIT 20;  -- Increased from 10 to 20 for better discovery
  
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
    ORDER BY t.created_at DESC, t.reward_points DESC  -- Latest first, then by reward points
    LIMIT 20;  -- Increased from 10 to 20 for better discovery
    
    RETURN COALESCE(fallback_quests, '[]'::json);
  END IF;
  
  RETURN COALESCE(available_quests, '[]'::json);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Grant permissions
GRANT EXECUTE ON FUNCTION get_available_quests_for_new_user(text) TO authenticated, anon;

-- 3. Test the function
SELECT get_available_quests_for_new_user('test_user_id') as latest_quests;
