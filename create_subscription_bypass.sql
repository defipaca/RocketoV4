-- Create RPC function to bypass RLS for subscription creation
CREATE OR REPLACE FUNCTION create_subscription_bypass_rls(
  p_startup_id uuid,
  p_status text,
  p_plan_id text
)
RETURNS TABLE (
  id uuid,
  startup_id uuid,
  status text,
  plan_id text,
  created_at timestamptz
) 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
BEGIN
  -- Insert subscription record (bypasses RLS due to SECURITY DEFINER)
  RETURN QUERY
  INSERT INTO subscriptions (startup_id, status, plan_id)
  VALUES (p_startup_id, p_status, p_plan_id)
  RETURNING 
    subscriptions.id,
    subscriptions.startup_id,
    subscriptions.status,
    subscriptions.plan_id,
    subscriptions.created_at;
END;
$$;

-- Grant execute permission to public
GRANT EXECUTE ON FUNCTION create_subscription_bypass_rls(uuid, text, text) TO public;
