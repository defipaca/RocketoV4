-- Enforce Beta Limits: 1 quest per user and 500 points maximum
-- This script creates functions to enforce the beta limits

-- 1. Function to check if user has reached quest creation limit
CREATE OR REPLACE FUNCTION check_quest_creation_limit(p_user_id text)
RETURNS json AS $$
DECLARE
  quest_count integer := 0;
  startup_id uuid;
  limit_reached boolean := false;
  limit_message text := '';
BEGIN
  -- Get the user's startup profile
  SELECT id INTO startup_id
  FROM startup_profiles
  WHERE owner_user_id = p_user_id;

  IF startup_id IS NULL THEN
    RETURN json_build_object(
      'can_create_quest', false,
      'quest_count', 0,
      'limit_reached', true,
      'limit_message', 'You need to create a startup profile first before creating quests.'
    );
  END IF;

  -- Count existing quests for this startup
  SELECT COUNT(*) INTO quest_count
  FROM campaigns
  WHERE startup_id = startup_id;

  -- Beta limit: 1 quest per user
  IF quest_count >= 1 THEN
    limit_reached := true;
    limit_message := 'Beta limit reached: You can only create 1 quest during the beta period.';
  ELSE
    limit_reached := false;
    limit_message := 'You can create 1 quest during the beta period.';
  END IF;

  RETURN json_build_object(
    'can_create_quest', NOT limit_reached,
    'quest_count', quest_count,
    'limit_reached', limit_reached,
    'limit_message', limit_message,
    'max_quests', 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Function to validate quest points limit
CREATE OR REPLACE FUNCTION validate_quest_points_limit(p_points integer)
RETURNS json AS $$
DECLARE
  limit_exceeded boolean := false;
  limit_message text := '';
BEGIN
  -- Beta limit: 500 points maximum per quest
  IF p_points > 500 THEN
    limit_exceeded := true;
    limit_message := 'Beta limit exceeded: Maximum 500 points per quest during the beta period.';
  ELSE
    limit_exceeded := false;
    limit_message := 'Points limit is within beta constraints.';
  END IF;

  RETURN json_build_object(
    'points_valid', NOT limit_exceeded,
    'points_requested', p_points,
    'max_points', 500,
    'limit_exceeded', limit_exceeded,
    'limit_message', limit_message
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Function to validate quest creation with all beta limits
CREATE OR REPLACE FUNCTION validate_quest_creation_beta_limits(
  p_user_id text,
  p_points integer
)
RETURNS json AS $$
DECLARE
  quest_limit_result json;
  points_limit_result json;
  can_create boolean := true;
  combined_message text := '';
BEGIN
  -- Check quest creation limit
  SELECT check_quest_creation_limit(p_user_id) INTO quest_limit_result;
  
  -- Check points limit
  SELECT validate_quest_points_limit(p_points) INTO points_limit_result;
  
  -- Determine if quest can be created
  can_create := (quest_limit_result->>'can_create_quest')::boolean 
                AND (points_limit_result->>'points_valid')::boolean;
  
  -- Combine messages
  combined_message := CASE
    WHEN NOT (quest_limit_result->>'can_create_quest')::boolean THEN
      quest_limit_result->>'limit_message'
    WHEN NOT (points_limit_result->>'points_valid')::boolean THEN
      points_limit_result->>'limit_message'
    ELSE
      'Quest creation is allowed within beta limits.'
  END;

  RETURN json_build_object(
    'can_create_quest', can_create,
    'quest_limit', quest_limit_result,
    'points_limit', points_limit_result,
    'combined_message', combined_message,
    'beta_limits_applied', true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION check_quest_creation_limit(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_quest_points_limit(integer) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_quest_creation_beta_limits(text, integer) TO authenticated, anon;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
