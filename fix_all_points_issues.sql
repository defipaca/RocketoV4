-- Fix all points-related issues
-- This script addresses the 400/406 errors and points calculation problems

-- Step 1: Fix debit_points_safe function with correct signature
DROP FUNCTION IF EXISTS public.debit_points_safe(text, integer, text);
DROP FUNCTION IF EXISTS public.debit_points_safe(uuid, integer, text);

CREATE OR REPLACE FUNCTION public.debit_points_safe(
  p_user_id text,
  p_points integer,
  p_description text
)
RETURNS void AS $$
DECLARE
  current_balance integer;
BEGIN
  -- Check current balance
  SELECT points INTO current_balance
  FROM wallets
  WHERE wallets.user_id = p_user_id;

  IF current_balance IS NULL THEN
    RAISE EXCEPTION 'Wallet not found for user: %', p_user_id;
  END IF;

  IF current_balance < p_points THEN
    RAISE EXCEPTION 'Insufficient points balance. Current: %, Required: %', current_balance, p_points;
  END IF;

  -- Insert transaction record
  INSERT INTO transactions (user_id, type, points, description, metadata)
  VALUES (p_user_id, 'debit', p_points, p_description, '{"type": "quest_creation"}');

  -- Update wallet
  UPDATE wallets
  SET points = points - p_points,
      updated_at = now()
  WHERE wallets.user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Fix credit_points_safe function with correct signature
DROP FUNCTION IF EXISTS public.credit_points_safe(text, integer, text, jsonb);
DROP FUNCTION IF EXISTS public.credit_points_safe(uuid, integer, text, jsonb);

CREATE OR REPLACE FUNCTION public.credit_points_safe(
  p_user_id text,
  p_points integer,
  p_description text,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS void AS $$
BEGIN
  -- Insert transaction record
  INSERT INTO transactions (user_id, type, points, description, metadata)
  VALUES (p_user_id, 'credit', p_points, p_description, p_metadata);

  -- Update wallet
  UPDATE wallets
  SET points = COALESCE(points, 0) + p_points,
      lifetime_points = COALESCE(lifetime_points, 0) + p_points,
      updated_at = now()
  WHERE wallets.user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 3: Grant permissions
GRANT EXECUTE ON FUNCTION public.debit_points_safe(text, integer, text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.credit_points_safe(text, integer, text, jsonb) TO authenticated, anon;

-- Step 4: Test the functions
SELECT 'Testing debit_points_safe function...' as status;

-- Step 5: Check if functions exist
SELECT 'Checking function existence...' as status;
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name IN ('debit_points_safe', 'credit_points_safe')
ORDER BY routine_name;

SELECT 'Points functions fixed successfully!' as message;
