#!/usr/bin/env node

/**
 * Create wallet functions in Supabase
 * Run this script to create the missing credit_points_safe and debit_points_safe functions
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env.server.local') });
dotenv.config({ path: join(__dirname, '../apps/web/.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   VITE_SUPABASE_URL:', !!supabaseUrl);
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', !!supabaseServiceKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const createWalletFunctions = async () => {
  console.log('🚀 Creating wallet functions...');

  const sql = `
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
`;

  try {
    // Split the SQL into individual statements
    const statements = sql.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        console.log('Executing:', statement.trim().substring(0, 50) + '...');
        const { error } = await supabase.rpc('exec', { sql: statement.trim() });
        
        if (error) {
          console.warn('Warning executing statement:', error.message);
          // Continue with other statements
        }
      }
    }
    
    console.log('✅ Wallet functions creation attempted!');
    console.log('   - If functions already exist, this is normal');
    console.log('   - Check your Supabase dashboard to verify functions were created');
    console.log('   - The app will use fallback methods if functions are missing');
    
  } catch (error) {
    console.error('❌ Error creating wallet functions:', error);
    console.log('💡 The app will use fallback methods, so this is not critical');
  }
};

// Run the script
createWalletFunctions();
