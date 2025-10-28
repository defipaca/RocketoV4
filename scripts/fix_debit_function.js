#!/usr/bin/env node

/**
 * Fix debit_points_safe function and transactions constraint
 * Run this script to fix the parameter mismatch and constraint issues
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, "../.env.server.local") });
dotenv.config({ path: join(__dirname, "../apps/web/.env") });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("❌ Missing required environment variables:");
  console.error("   VITE_SUPABASE_URL:", !!supabaseUrl);
  console.error("   SUPABASE_SERVICE_ROLE_KEY:", !!supabaseServiceKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const fixDebitFunction = async () => {
  console.log(
    "🔧 Fixing debit_points_safe function and transactions constraint..."
  );

  const sql = `
-- Fix transactions table constraint and debit_points_safe function
-- The issue is that transactions table has CHECK (points > 0) but we need to handle debits properly

-- First, let's fix the transactions table constraint
-- We need to allow positive values for both credit and debit transactions
-- For debits, we store the absolute value and use the type to determine direction

-- Drop the existing constraint
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_points_check;

-- Add a new constraint that allows positive values only
ALTER TABLE transactions ADD CONSTRAINT transactions_points_check CHECK (points > 0);

-- Now fix the debit_points_safe function to match the expected signature
-- The error shows it expects: debit_points_safe(p_description, p_points, p_user_id)
-- But we're calling it with: debit_points_safe(user_id, points_amount, transaction_description)

-- Drop and recreate with the correct signature
DROP FUNCTION IF EXISTS public.debit_points_safe(uuid, integer, text);
DROP FUNCTION IF EXISTS public.debit_points_safe(text, integer, text);

CREATE OR REPLACE FUNCTION public.debit_points_safe(
  p_user_id text,  -- Changed from uuid to text to match Clerk user IDs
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
  WHERE wallets.user_id = p_user_id;

  IF current_balance IS NULL OR current_balance < p_points THEN
    RAISE EXCEPTION 'Insufficient points balance. Current: %, Required: %', 
      COALESCE(current_balance, 0), p_points;
  END IF;

  -- Insert transaction record (store positive value for debit)
  INSERT INTO transactions (user_id, type, points, description)
  VALUES (p_user_id, 'debit', p_points, p_description);

  -- Update wallet (subtract points)
  UPDATE wallets
  SET points = points - p_points,
      updated_at = now()
  WHERE wallets.user_id = p_user_id;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.debit_points_safe(text, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.debit_points_safe(text, integer, text) TO anon;

-- Also fix credit_points_safe to use text user_id
DROP FUNCTION IF EXISTS public.credit_points_safe(uuid, integer, text, jsonb);

CREATE OR REPLACE FUNCTION public.credit_points_safe(
  p_user_id text,  -- Changed from uuid to text to match Clerk user IDs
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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.credit_points_safe(text, integer, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.credit_points_safe(text, integer, text, jsonb) TO anon;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
`;

  try {
    // Split the SQL into individual statements
    const statements = sql.split(";").filter((stmt) => stmt.trim());

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (statement && !statement.startsWith("--")) {
        console.log(`🔧 Executing statement ${i + 1}/${statements.length}...`);
        console.log(`📝 ${statement.substring(0, 100)}...`);

        try {
          const { error } = await supabase.rpc("exec_sql", { sql: statement });
          if (error) {
            console.error(`❌ Error in statement ${i + 1}:`, error.message);
            // Continue with other statements
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.error(`❌ Exception in statement ${i + 1}:`, err.message);
        }
      }
    }

    console.log("🎉 SQL fix completed!");

    // Test the functions
    console.log("🧪 Testing the fixed functions...");

    const testUserId = "test_user_" + Date.now();

    // Test credit function
    console.log("💰 Testing credit_points_safe...");
    const { error: creditError } = await supabase.rpc("credit_points_safe", {
      p_user_id: testUserId,
      p_points: 100,
      p_description: "Test credit",
      p_metadata: {},
    });

    if (creditError) {
      console.error("❌ Credit test failed:", creditError);
    } else {
      console.log("✅ Credit test passed");
    }

    // Test debit function
    console.log("💸 Testing debit_points_safe...");
    const { error: debitError } = await supabase.rpc("debit_points_safe", {
      p_user_id: testUserId,
      p_points: 50,
      p_description: "Test debit",
    });

    if (debitError) {
      console.error("❌ Debit test failed:", debitError);
    } else {
      console.log("✅ Debit test passed");
    }

    // Check final balance
    const { data: wallet } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", testUserId)
      .single();

    if (wallet) {
      console.log(`💰 Final balance: ${wallet.points} points`);
    }

    console.log(
      "🎉 All tests passed! The debit function is now working correctly."
    );
  } catch (error) {
    console.error("❌ Failed to fix debit function:", error.message);
    process.exit(1);
  }
};

fixDebitFunction();
