-- Fix points allocation system for task completion
-- This addresses the issue where points are not being allocated after task completion

-- Step 1: Check current function status
SELECT 'Checking current function status...' as status;
SELECT routine_name, routine_type, specific_name
FROM information_schema.routines 
WHERE routine_name IN ('debit_points_safe', 'credit_points_safe')
ORDER BY routine_name;

-- Step 2: Drop existing functions to recreate them properly
DROP FUNCTION IF EXISTS public.debit_points_safe(text, integer, text);
DROP FUNCTION IF EXISTS public.debit_points_safe(uuid, integer, text);
DROP FUNCTION IF EXISTS public.credit_points_safe(text, integer, text, jsonb);
DROP FUNCTION IF EXISTS public.credit_points_safe(uuid, integer, text, jsonb);

-- Step 3: Create debit_points_safe function with correct signature
CREATE OR REPLACE FUNCTION public.debit_points_safe(
  p_user_id text,  -- Clerk user ID format
  p_points integer,
  p_description text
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
  WHERE user_id = p_user_id;
  
  -- If no wallet exists, create one with 0 points
  IF current_balance IS NULL THEN
    INSERT INTO wallets (user_id, points, lifetime_points)
    VALUES (p_user_id, 0, 0);
    current_balance := 0;
  END IF;
  
  -- Check if sufficient balance
  IF current_balance < p_points THEN
    RAISE EXCEPTION 'Insufficient points. Current: %, Required: %', current_balance, p_points;
  END IF;
  
  -- Insert transaction record
  INSERT INTO transactions (user_id, type, points, description)
  VALUES (p_user_id, 'debit', p_points, p_description);
  
  -- Update wallet
  UPDATE wallets 
  SET points = points - p_points,
      updated_at = now()
  WHERE user_id = p_user_id;
END;
$$;

-- Step 4: Create credit_points_safe function with correct signature
CREATE OR REPLACE FUNCTION public.credit_points_safe(
  p_user_id text,  -- Clerk user ID format
  p_points integer,
  p_description text,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert transaction record first
  INSERT INTO transactions (user_id, type, points, description, metadata)
  VALUES (p_user_id, 'credit', p_points, p_description, p_metadata);

  -- Update or create wallet
  INSERT INTO wallets (user_id, points, lifetime_points)
  VALUES (p_user_id, p_points, p_points)
  ON CONFLICT (user_id) DO UPDATE SET
    points = wallets.points + p_points,
    lifetime_points = wallets.lifetime_points + p_points,
    updated_at = now();
END;
$$;

-- Step 5: Grant execute permissions
GRANT EXECUTE ON FUNCTION public.debit_points_safe(text, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.debit_points_safe(text, integer, text) TO anon;
GRANT EXECUTE ON FUNCTION public.credit_points_safe(text, integer, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.credit_points_safe(text, integer, text, jsonb) TO anon;

-- Step 6: Test the functions
SELECT 'Testing functions...' as status;

-- Test credit function
DO $$
DECLARE
  test_user_id text := 'test_user_' || extract(epoch from now());
BEGIN
  -- Test credit
  PERFORM credit_points_safe(test_user_id, 100, 'Test credit', '{"test": true}');
  RAISE NOTICE 'Credit function test passed for user: %', test_user_id;
  
  -- Test debit
  PERFORM debit_points_safe(test_user_id, 50, 'Test debit');
  RAISE NOTICE 'Debit function test passed for user: %', test_user_id;
  
  -- Clean up
  DELETE FROM wallets WHERE user_id = test_user_id;
  DELETE FROM transactions WHERE user_id = test_user_id;
END $$;

-- Step 7: Verify functions exist and are accessible
SELECT 'Verifying functions...' as status;
SELECT routine_name, routine_type, specific_name
FROM information_schema.routines 
WHERE routine_name IN ('debit_points_safe', 'credit_points_safe')
ORDER BY routine_name;

-- Step 8: Check if there are any existing submissions that need to be processed
SELECT 'Checking for pending submissions...' as status;
SELECT 
  s.id,
  s.user_id,
  s.task_id,
  s.status,
  t.reward_points,
  c.title as campaign_title
FROM submissions s
JOIN tasks t ON s.task_id = t.id
JOIN campaigns c ON t.campaign_id = c.id
WHERE s.status = 'approved'
ORDER BY s.created_at DESC
LIMIT 10;

-- Step 9: Check wallet balances for the specific user
SELECT 'Checking wallet balance for user...' as status;
SELECT 
  user_id,
  points,
  lifetime_points,
  updated_at
FROM wallets 
WHERE user_id = 'user_32EUTIJrdHa7E2dno6buRHqehrF';

-- Step 10: Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';

SELECT 'Points allocation system fixed successfully!' as message;

