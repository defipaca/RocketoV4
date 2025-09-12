-- Fix Startup Points System
-- Run this in your Supabase SQL Editor

-- STEP 1: Update the create_startup_profile function to give initial points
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
  -- Create startup profile
  RETURN QUERY
  INSERT INTO startup_profiles (
    owner_user_id, name, logo_url, website, description, status
  ) VALUES (
    p_owner_user_id, p_name, p_logo_url, p_website, p_description, 'verified'
  )
  RETURNING
    startup_profiles.id,
    startup_profiles.owner_user_id,
    startup_profiles.name,
    startup_profiles.logo_url,
    startup_profiles.website,
    startup_profiles.description,
    startup_profiles.status::text,
    startup_profiles.created_at,
    startup_profiles.updated_at;
    
  -- Give startup initial trial points (500 points)
  PERFORM credit_points_safe(
    p_owner_user_id,
    500,
    'Startup trial points - Welcome to Rocketo!',
    '{"type": "startup_trial_points", "startup_name": "' || p_name || '"}'
  );
END;
$$;

-- STEP 2: Give existing startups their trial points if they don't have any
INSERT INTO wallets (user_id, points, lifetime_points, cash_cents)
SELECT 
  sp.owner_user_id,
  500,
  500,
  0
FROM startup_profiles sp
WHERE NOT EXISTS (
  SELECT 1 FROM wallets w WHERE w.user_id = sp.owner_user_id
)
ON CONFLICT (user_id) DO NOTHING;

-- STEP 3: Add transaction records for existing startups
INSERT INTO transactions (user_id, type, points, description, metadata)
SELECT 
  sp.owner_user_id,
  'credit',
  500,
  'Startup trial points - Welcome to Rocketo!',
  '{"type": "startup_trial_points", "startup_name": "' || sp.name || '"}'
FROM startup_profiles sp
WHERE NOT EXISTS (
  SELECT 1 FROM transactions t 
  WHERE t.user_id = sp.owner_user_id 
  AND t.description LIKE '%Startup trial points%'
);

-- STEP 4: Grant permissions
GRANT EXECUTE ON FUNCTION create_startup_profile(text, text, text, text, text) TO public;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';

-- STEP 5: Show results
SELECT 
  'Startup points system updated successfully!' as message,
  COUNT(*) as total_startups,
  COUNT(CASE WHEN w.points > 0 THEN 1 END) as startups_with_points,
  COALESCE(SUM(w.points), 0) as total_startup_points
FROM startup_profiles sp
LEFT JOIN wallets w ON w.user_id = sp.owner_user_id;
