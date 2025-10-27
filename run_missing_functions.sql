-- Run the missing SQL functions in production
-- This script creates the functions that are causing 404 errors

-- 1. Function to check if a user has completed any quests
CREATE OR REPLACE FUNCTION check_user_quest_completion(p_user_id text)
RETURNS json AS $$
DECLARE
  completed_quests_count integer;
  has_completed_any boolean;
BEGIN
  SELECT COUNT(*) INTO completed_quests_count
  FROM submissions s
  WHERE s.user_id = p_user_id AND s.status = 'approved';

  has_completed_any := completed_quests_count > 0;

  RETURN json_build_object(
    'has_completed_quests', has_completed_any,
    'completed_quests_count', completed_quests_count,
    'can_create_campaigns', has_completed_any
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Function to validate campaign creation eligibility
CREATE OR REPLACE FUNCTION validate_campaign_creation_eligibility(p_user_id text)
RETURNS json AS $$
DECLARE
  quest_completion_data json;
  user_profile record;
BEGIN
  SELECT * INTO user_profile
  FROM user_profiles
  WHERE user_id = p_user_id;

  SELECT check_user_quest_completion(p_user_id) INTO quest_completion_data;

  RETURN json_build_object(
    'user_id', p_user_id,
    'user_role', COALESCE(user_profile.role, 'unknown'),
    'quest_completion', quest_completion_data,
    'is_eligible', (quest_completion_data->>'can_create_campaigns')::boolean,
    'requirement_message', CASE
      WHEN (quest_completion_data->>'can_create_campaigns')::boolean THEN
        'Great! You have completed quests and can now create your own campaigns.'
      ELSE
        'To create campaigns, you must first complete at least one quest to understand the platform experience.'
    END
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Function to get available quests for new users
CREATE OR REPLACE FUNCTION get_available_quests_for_new_user(p_user_id text)
RETURNS json AS $$
DECLARE
  available_quests json;
BEGIN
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

  RETURN COALESCE(available_quests, '[]'::json);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Function to validate campaign creation with limits (if needed)
CREATE OR REPLACE FUNCTION validate_campaign_creation_with_limits(p_user_id text)
RETURNS json AS $$
DECLARE
  quest_completion_data json;
  user_profile record;
  startup_profile record;
BEGIN
  -- Get user profile
  SELECT * INTO user_profile
  FROM user_profiles
  WHERE user_id = p_user_id;

  -- Get quest completion data
  SELECT check_user_quest_completion(p_user_id) INTO quest_completion_data;

  -- Get startup profile if user has one
  SELECT * INTO startup_profile
  FROM startup_profiles
  WHERE owner_user_id = p_user_id;

  RETURN json_build_object(
    'user_id', p_user_id,
    'user_role', COALESCE(user_profile.role, 'unknown'),
    'quest_completion', quest_completion_data,
    'startup_profile', CASE 
      WHEN startup_profile.id IS NOT NULL THEN
        json_build_object(
          'id', startup_profile.id,
          'name', startup_profile.name,
          'status', startup_profile.status
        )
      ELSE NULL
    END,
    'is_eligible', (quest_completion_data->>'can_create_campaigns')::boolean,
    'requirement_message', CASE
      WHEN (quest_completion_data->>'can_create_campaigns')::boolean THEN
        'Great! You have completed quests and can now create your own campaigns.'
      ELSE
        'To create campaigns, you must first complete at least one quest to understand the platform experience.'
    END
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION check_user_quest_completion(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_campaign_creation_eligibility(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_available_quests_for_new_user(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_campaign_creation_with_limits(text) TO authenticated, anon;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
