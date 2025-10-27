-- Create the missing create_startup_profile function
-- This function creates a startup profile and initializes the owner's wallet

CREATE OR REPLACE FUNCTION create_startup_profile(
  p_owner_user_id text,
  p_name text,
  p_logo_url text DEFAULT '',
  p_website text DEFAULT '',
  p_description text DEFAULT ''
)
RETURNS TABLE(
  id uuid,
  owner_user_id text,
  name text,
  logo_url text,
  website text,
  description text,
  industry text,
  status text,
  owner_email text,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_startup_id uuid;
  owner_email text;
BEGIN
  -- Get owner email from auth.users
  SELECT email INTO owner_email
  FROM auth.users
  WHERE id::text = p_owner_user_id;
  
  -- Create startup profile
  INSERT INTO startup_profiles (
    owner_user_id,
    name,
    logo_url,
    website,
    description,
    status,
    owner_email
  ) VALUES (
    p_owner_user_id,
    p_name,
    p_logo_url,
    p_website,
    p_description,
    'pending',
    owner_email
  )
  RETURNING id INTO new_startup_id;
  
  -- Initialize owner's wallet with 1000 points for beta testing
  INSERT INTO wallets (user_id, points, lifetime_points, cash_cents)
  VALUES (p_owner_user_id, 1000, 1000, 0)
  ON CONFLICT (user_id) DO UPDATE SET
    points = GREATEST(wallets.points, 1000),
    lifetime_points = GREATEST(wallets.lifetime_points, 1000),
    updated_at = now();
  
  -- Add transaction record for initial points
  INSERT INTO transactions (user_id, type, points, description, metadata)
  VALUES (
    p_owner_user_id,
    'credit',
    1000,
    'Welcome bonus - Startup profile created',
    jsonb_build_object('type', 'startup_welcome', 'startup_id', new_startup_id)
  );
  
  -- Return the created startup profile
  RETURN QUERY
  SELECT 
    sp.id,
    sp.owner_user_id,
    sp.name,
    sp.logo_url,
    sp.website,
    sp.description,
    sp.industry,
    sp.status,
    sp.owner_email,
    sp.created_at,
    sp.updated_at
  FROM startup_profiles sp
  WHERE sp.id = new_startup_id;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION create_startup_profile(text, text, text, text, text) TO authenticated, anon;
