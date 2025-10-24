-- Fix Campaign Limit Enforcement
-- This adds proper validation to prevent trial users from creating more than 1 campaign

-- 1. Function to check campaign creation limits
CREATE OR REPLACE FUNCTION check_campaign_creation_limits(p_user_id text, p_startup_id uuid)
RETURNS json AS $$
DECLARE
  existing_campaigns_count integer;
  user_subscription_status text;
  is_trial_user boolean;
  can_create_campaign boolean;
  limit_message text;
BEGIN
  -- Count existing campaigns for this startup
  SELECT COUNT(*) INTO existing_campaigns_count
  FROM campaigns c
  WHERE c.startup_id = p_startup_id;
  
  -- Check if user has an active subscription
  SELECT s.status INTO user_subscription_status
  FROM subscriptions s
  WHERE s.startup_id = p_startup_id
    AND s.status = 'active'
  LIMIT 1;
  
  -- Determine if user is on trial (no active subscription)
  is_trial_user := (user_subscription_status IS NULL OR user_subscription_status != 'active');
  
  -- Apply limits based on subscription status
  IF is_trial_user THEN
    -- Trial users: 1 campaign limit
    can_create_campaign := existing_campaigns_count < 1;
    limit_message := CASE 
      WHEN existing_campaigns_count >= 1 THEN 
        'Trial limit reached: You can create 1 free campaign. Subscribe to create unlimited campaigns.'
      ELSE 
        'You can create 1 free campaign. Subscribe for unlimited campaigns.'
    END;
  ELSE
    -- Paid users: unlimited campaigns
    can_create_campaign := true;
    limit_message := 'You have unlimited campaign creation with your subscription.';
  END IF;
  
  RETURN json_build_object(
    'can_create_campaign', can_create_campaign,
    'existing_campaigns_count', existing_campaigns_count,
    'is_trial_user', is_trial_user,
    'subscription_status', COALESCE(user_subscription_status, 'none'),
    'limit_message', limit_message,
    'max_campaigns', CASE WHEN is_trial_user THEN 1 ELSE -1 END -- -1 means unlimited
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Enhanced campaign creation validation function
CREATE OR REPLACE FUNCTION validate_campaign_creation_with_limits(p_user_id text)
RETURNS json AS $$
DECLARE
  quest_completion_data json;
  campaign_limits_data json;
  user_profile record;
  startup_profile record;
  eligibility_result json;
BEGIN
  -- Get user profile info
  SELECT * INTO user_profile
  FROM user_profiles
  WHERE user_id = p_user_id;
  
  -- Get startup profile for this user
  SELECT * INTO startup_profile
  FROM startup_profiles
  WHERE owner_id = p_user_id
  LIMIT 1;
  
  -- Check quest completion requirement
  SELECT check_user_quest_completion(p_user_id) INTO quest_completion_data;
  
  -- Check campaign creation limits
  IF startup_profile IS NOT NULL THEN
    SELECT check_campaign_creation_limits(p_user_id, startup_profile.id) INTO campaign_limits_data;
  ELSE
    campaign_limits_data := json_build_object(
      'can_create_campaign', false,
      'existing_campaigns_count', 0,
      'is_trial_user', true,
      'subscription_status', 'none',
      'limit_message', 'You must create a startup profile first.',
      'max_campaigns', 0
    );
  END IF;
  
  -- Combine both requirements
  eligibility_result := json_build_object(
    'user_id', p_user_id,
    'user_role', COALESCE(user_profile.role, 'unknown'),
    'startup_profile_exists', startup_profile IS NOT NULL,
    'quest_completion', quest_completion_data,
    'campaign_limits', campaign_limits_data,
    'is_eligible', (quest_completion_data->>'can_create_campaigns')::boolean 
                   AND (campaign_limits_data->>'can_create_campaign')::boolean,
    'requirement_message', CASE 
      WHEN startup_profile IS NULL THEN 
        'You must create a startup profile first.'
      WHEN NOT (quest_completion_data->>'can_create_campaigns')::boolean THEN 
        'To create campaigns, you must first complete at least one quest to understand the platform experience.'
      WHEN NOT (campaign_limits_data->>'can_create_campaign')::boolean THEN 
        campaign_limits_data->>'limit_message'
      ELSE 
        'Great! You can create a new campaign.'
    END
  );
  
  RETURN eligibility_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Grant permissions
GRANT EXECUTE ON FUNCTION check_campaign_creation_limits(text, uuid) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_campaign_creation_with_limits(text) TO authenticated, anon;
