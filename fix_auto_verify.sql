-- Fix auto-verification for startup profiles
-- Run this in your Supabase SQL Editor

-- STEP 1: Update any existing pending profiles to verified
UPDATE startup_profiles 
SET status = 'verified' 
WHERE status = 'pending';

-- STEP 2: Update the create_startup_profile function to auto-verify new profiles
DROP FUNCTION IF EXISTS create_startup_profile(text,text,text,text,text);

CREATE OR REPLACE FUNCTION create_startup_profile(
  p_owner_user_id text,
  p_name text,
  p_logo_url text,
  p_website text,
  p_description text
)
RETURNS TABLE (
  id uuid,
  owner_user_id text,
  name text,
  logo_url text,
  website text,
  description text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Check if user already has a startup profile
  IF EXISTS (SELECT 1 FROM startup_profiles WHERE startup_profiles.owner_user_id = p_owner_user_id) THEN
    RAISE EXCEPTION 'User already has a startup profile';
  END IF;

  -- Validate required parameters
  IF p_owner_user_id IS NULL OR p_owner_user_id = '' THEN
    RAISE EXCEPTION 'owner_user_id cannot be null or empty';
  END IF;
  
  IF p_name IS NULL OR p_name = '' THEN
    RAISE EXCEPTION 'name cannot be null or empty';
  END IF;

  RETURN QUERY
  INSERT INTO startup_profiles (
    owner_user_id, name, logo_url, website, description, status
  ) VALUES (
    p_owner_user_id, p_name, COALESCE(p_logo_url, ''), COALESCE(p_website, ''), COALESCE(p_description, ''), 'verified'
  )
  RETURNING
    startup_profiles.id AS id,
    startup_profiles.owner_user_id AS owner_user_id,
    startup_profiles.name AS name,
    startup_profiles.logo_url AS logo_url,
    startup_profiles.website AS website,
    startup_profiles.description AS description,
    startup_profiles.status::text AS status,
    startup_profiles.created_at AS created_at,
    startup_profiles.updated_at AS updated_at;
END;
$$;

-- STEP 3: Grant permissions
GRANT EXECUTE ON FUNCTION create_startup_profile(text, text, text, text, text) TO public;

-- Verify the changes
SELECT 'Existing profiles updated to verified:' as message, count(*) as count 
FROM startup_profiles WHERE status = 'verified';
