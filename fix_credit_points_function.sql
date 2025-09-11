-- Fix credit_points_safe function
-- This ensures the function exists and is properly accessible

-- Drop and recreate the function to ensure it's properly defined
DROP FUNCTION IF EXISTS public.credit_points_safe(uuid, integer, text, jsonb);

-- Create the credit_points_safe function
CREATE OR REPLACE FUNCTION public.credit_points_safe(
  user_id uuid,
  points_amount integer,
  transaction_description text,
  transaction_metadata jsonb DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert transaction record first
  INSERT INTO transactions (user_id, type, points, description, metadata)
  VALUES (user_id, 'credit', points_amount, transaction_description, transaction_metadata);

  -- Update or create wallet
  INSERT INTO wallets (user_id, points, lifetime_points)
  VALUES (user_id, points_amount, points_amount)
  ON CONFLICT (user_id) DO UPDATE SET
    points = wallets.points + points_amount,
    lifetime_points = wallets.lifetime_points + points_amount,
    updated_at = now();
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.credit_points_safe(uuid, integer, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.credit_points_safe(uuid, integer, text, jsonb) TO anon;

-- Also ensure debit_points_safe exists
DROP FUNCTION IF EXISTS public.debit_points_safe(uuid, integer, text);

CREATE OR REPLACE FUNCTION public.debit_points_safe(
  user_id uuid,
  points_amount integer,
  transaction_description text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_balance integer;
BEGIN
  -- Check current balance
  SELECT points INTO current_balance
  FROM wallets
  WHERE wallets.user_id = debit_points_safe.user_id;

  IF current_balance IS NULL OR current_balance < points_amount THEN
    RAISE EXCEPTION 'Insufficient points balance';
  END IF;

  -- Insert transaction record
  INSERT INTO transactions (user_id, type, points, description)
  VALUES (user_id, 'debit', points_amount, transaction_description);

  -- Update wallet
  UPDATE wallets
  SET points = points - points_amount,
      updated_at = now()
  WHERE wallets.user_id = debit_points_safe.user_id;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.debit_points_safe(uuid, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.debit_points_safe(uuid, integer, text) TO anon;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
