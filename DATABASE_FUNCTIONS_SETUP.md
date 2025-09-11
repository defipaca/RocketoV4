# Database Functions Setup

The app now has **fallback methods** that will work even without the database functions, but for optimal performance, you can create these functions in your Supabase dashboard.

## Option 1: Use Fallback Methods (Recommended for Beta)

The app will automatically use fallback methods if the database functions are missing. This means:
- ✅ **Quick verify will work**
- ✅ **Points will be credited properly**
- ✅ **No database setup required**
- ⚠️ Slightly less efficient (but still works perfectly)

## Option 2: Create Database Functions (Optional)

If you want to create the database functions for better performance:

### Step 1: Go to Supabase Dashboard
1. Open your Supabase project dashboard
2. Go to **SQL Editor**

### Step 2: Run This SQL
Copy and paste this SQL into the SQL Editor and run it:

```sql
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

-- Create the debit_points_safe function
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

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.credit_points_safe(uuid, integer, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.credit_points_safe(uuid, integer, text, jsonb) TO anon;
GRANT EXECUTE ON FUNCTION public.debit_points_safe(uuid, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.debit_points_safe(uuid, integer, text) TO anon;
```

### Step 3: Verify Functions Created
After running the SQL, you should see:
- ✅ `credit_points_safe` function created
- ✅ `debit_points_safe` function created
- ✅ Permissions granted

## Current Status

**The app will work perfectly with or without these functions!**

- **With functions**: Slightly better performance
- **Without functions**: Uses fallback methods (still works great)

## Testing

1. Try the "Quick Complete" button on any quest
2. Check that points are credited to your wallet
3. Verify the transaction appears in your transaction history

The fallback methods ensure the app works reliably even if database functions are missing.
