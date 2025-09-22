-- Quest Completion Requirement for Campaign Creation
-- This SQL creates functions to check if users have completed quests before allowing campaign creation

-- 1. Function to check if a user has completed any quests
CREATE OR REPLACE FUNCTION check_user_quest_completion(p_user_id text)
RETURNS json AS $$
DECLARE
  completed_quests_count integer;
  total_quests_attempted integer;
  has_completed_any boolean;
  latest_completion_date timestamptz;
  quest_completion_details json;
BEGIN
  -- Count completed quests (approved submissions)
  SELECT COUNT(*) INTO completed_quests_count
  FROM submissions s
  WHERE s.user_id = p_user_id 
    AND s.status = 'approved';
  
  -- Count total quests attempted
  SELECT COUNT(*) INTO total_quests_attempted
  FROM submissions s
  WHERE s.user_id = p_user_id;
  
  -- Check if user has completed at least one quest
  has_completed_any := completed_quests_count > 0;
  
  -- Get latest completion date
  SELECT MAX(s.created_at) INTO latest_completion_date
  FROM submissions s
  WHERE s.user_id = p_user_id 
    AND s.status = 'approved';
  
  -- Get detailed quest completion info
  SELECT json_agg(
    json_build_object(
      'task_id', s.task_id,
      'campaign_title', c.title,
      'startup_name', sp.name,
      'reward_points', t.reward_points,
      'completed_at', s.reviewed_at,
      'status', s.status
    )
  ) INTO quest_completion_details
  FROM submissions s
  JOIN tasks t ON s.task_id = t.id
  JOIN campaigns c ON t.campaign_id = c.id
  JOIN startup_profiles sp ON c.startup_id = sp.id
  WHERE s.user_id = p_user_id 
    AND s.status = 'approved'
  ORDER BY s.reviewed_at DESC;
  
  RETURN json_build_object(
    'has_completed_quests', has_completed_any,
    'completed_quests_count', completed_quests_count,
    'total_quests_attempted', total_quests_attempted,
    'latest_completion_date', latest_completion_date,
    'quest_details', COALESCE(quest_completion_details, '[]'::json),
    'can_create_campaigns', has_completed_any
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Function to get available quests for users who haven't completed any
CREATE OR REPLACE FUNCTION get_available_quests_for_new_user(p_user_id text)
RETURNS json AS $$
DECLARE
  available_quests json;
BEGIN
  -- Get active quests that the user hasn't attempted yet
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

-- 3. Function to validate campaign creation eligibility
CREATE OR REPLACE FUNCTION validate_campaign_creation_eligibility(p_user_id text)
RETURNS json AS $$
DECLARE
  quest_completion_data json;
  user_profile record;
  eligibility_result json;
BEGIN
  -- Get user profile info
  SELECT * INTO user_profile
  FROM user_profiles
  WHERE user_id = p_user_id;
  
  -- Check quest completion
  SELECT check_user_quest_completion(p_user_id) INTO quest_completion_data;
  
  -- Build eligibility result
  eligibility_result := json_build_object(
    'user_id', p_user_id,
    'user_role', user_profile.role,
    'quest_completion', quest_completion_data,
    'is_eligible', (quest_completion_data->>'can_create_campaigns')::boolean,
    'requirement_message', CASE 
      WHEN (quest_completion_data->>'can_create_campaigns')::boolean THEN 
        'Great! You have completed quests and can now create your own campaigns.'
      ELSE 
        'To create campaigns, you must first complete at least one quest to understand the platform experience.'
    END
  );
  
  RETURN eligibility_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Grant permissions
GRANT EXECUTE ON FUNCTION check_user_quest_completion(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_available_quests_for_new_user(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_campaign_creation_eligibility(text) TO authenticated, anon;

-- 5. Create a view for easy quest completion checking
CREATE OR REPLACE VIEW user_quest_completion_summary AS
SELECT 
  up.user_id,
  up.username,
  up.role,
  COUNT(s.id) as total_submissions,
  COUNT(CASE WHEN s.status = 'approved' THEN 1 END) as completed_quests,
  COUNT(CASE WHEN s.status = 'pending' THEN 1 END) as pending_quests,
  COUNT(CASE WHEN s.status = 'rejected' THEN 1 END) as rejected_quests,
  MAX(CASE WHEN s.status = 'approved' THEN s.reviewed_at END) as last_completion_date,
  CASE WHEN COUNT(CASE WHEN s.status = 'approved' THEN 1 END) > 0 THEN true ELSE false END as can_create_campaigns
FROM user_profiles up
LEFT JOIN submissions s ON up.user_id = s.user_id
GROUP BY up.user_id, up.username, up.role;

-- Grant access to the view
GRANT SELECT ON user_quest_completion_summary TO authenticated, anon;
