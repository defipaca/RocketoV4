// Script to check the actual function signature in the database
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkFunctionSignature() {
  console.log("🔍 Checking credit_points_safe function signature...\n");

  const testUserId = "user_32EUTIJrdHa7E2dno6buRHqehrF";

  // Try different function signatures
  const signatures = [
    {
      name: "Original signature (p_points, p_description, p_metadata, p_user_id)",
      params: {
        p_user_id: testUserId,
        p_points: 10,
        p_description: "Test 1",
        p_metadata: { test: true },
      },
    },
    {
      name: "New signature (p_points_amount, p_transaction_description, p_transaction_metadata, p_user_id, p_wallet_type)",
      params: {
        p_user_id: testUserId,
        p_points_amount: 10,
        p_transaction_description: "Test 2",
        p_transaction_metadata: { test: true },
        p_wallet_type: "personal",
      },
    },
    {
      name: "Alternative signature (p_user_id, p_points, p_description, p_metadata)",
      params: {
        p_user_id: testUserId,
        p_points: 10,
        p_description: "Test 3",
        p_metadata: { test: true },
      },
    },
  ];

  for (const signature of signatures) {
    console.log(`🧪 Testing: ${signature.name}`);
    try {
      const { error } = await supabase.rpc("credit_points_safe", signature.params);
      if (error) {
        console.log(`❌ Failed: ${error.message}`);
        if (error.hint) {
          console.log(`💡 Hint: ${error.hint}`);
        }
      } else {
        console.log(`✅ SUCCESS: This signature works!`);
        console.log(`📝 Working parameters:`, signature.params);
        break;
      }
    } catch (err) {
      console.log(`❌ Error: ${err.message}`);
    }
    console.log("");
  }

  // Also check what functions are available
  console.log("🔍 Checking available functions...");
  try {
    const { data, error } = await supabase
      .from("pg_proc")
      .select("proname, pronargs")
      .like("proname", "%credit%")
      .or("proname.like.%points%");

    if (error) {
      console.log("❌ Error checking functions:", error);
    } else {
      console.log("📝 Available functions:");
      data?.forEach((func) => {
        console.log(`  - ${func.proname} (${func.pronargs} args)`);
      });
    }
  } catch (err) {
    console.log("❌ Error querying functions:", err);
  }
}

checkFunctionSignature();
