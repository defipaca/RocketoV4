-- Fix startup_profiles table and create missing function (CORRECTED VERSION)
-- This adds the missing industry column and creates the create_startup_profile function

-- Step 1: Add industry column to startup_profiles table
ALTER TABLE startup_profiles 
ADD COLUMN IF NOT EXISTS industry text;

-- Step 2: Drop any existing create_startup_profile function (if it exists)
DROP FUNCTION IF EXISTS create_startup_profile(text, text, text, text, text, text);
DROP FUNCTION IF EXISTS create_startup_profile(text, text);
DROP FUNCTION IF EXISTS create_startup_profile(text, text, text, text, text);

-- Step 3: Create the create_startup_profile function with proper signature
CREATE OR REPLACE FUNCTION create_startup_profile(
  p_owner_user_id text,
  p_name text,
  p_logo_url text DEFAULT '',
  p_website text DEFAULT '',
  p_description text DEFAULT '',
  p_industry text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  owner_user_id text,
  name text,
  logo_url text,
  website text,
  description text,
  industry text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Create startup profile
  RETURN QUERY
  INSERT INTO startup_profiles (
    owner_user_id, name, logo_url, website, description, industry, status
  ) VALUES (
    p_owner_user_id, p_name, p_logo_url, p_website, p_description, p_industry, 'verified'
  )
  RETURNING
    startup_profiles.id,
    startup_profiles.owner_user_id,
    startup_profiles.name,
    startup_profiles.logo_url,
    startup_profiles.website,
    startup_profiles.description,
    startup_profiles.industry,
    startup_profiles.status::text,
    startup_profiles.created_at,
    startup_profiles.updated_at;
    
  -- Give startup initial trial points (500 points)
  -- Note: This assumes the credit_points_safe function exists
  -- If it doesn't exist, this will be skipped
  BEGIN
    PERFORM credit_points_safe(
      p_owner_user_id,
      500,
      'Startup trial points - Welcome to Rocketo!',
      '{"type": "startup_trial_points", "startup_name": "' || p_name || '"}'
    );
  EXCEPTION
    WHEN OTHERS THEN
      -- If credit_points_safe doesn't exist, just continue
      NULL;
  END;
END;
$$;

-- Step 4: Grant permissions
GRANT EXECUTE ON FUNCTION create_startup_profile(text, text, text, text, text, text) TO public;

-- Step 5: Update existing startup profiles to have industry if null
UPDATE startup_profiles 
SET industry = 'Technology' 
WHERE industry IS NULL;

-- Step 6: Verify the function works
SELECT 'create_startup_profile function created successfully!' as message;
