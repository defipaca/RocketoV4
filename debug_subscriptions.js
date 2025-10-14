// Debug subscriptions counter issue
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function debugSubscriptions() {
  console.log("🔍 Debugging OG Lifetime Subscriptions Counter...\n");

  // Test 1: Check if we can read subscriptions table
  console.log("📖 Test 1: Reading all subscriptions...");
  const { data: allSubs, error: readError } = await supabase
    .from('subscriptions')
    .select('*');
  
  if (readError) {
    console.error("❌ Error reading subscriptions:", readError);
    console.log("⚠️ This might be an RLS policy issue!\n");
  } else {
    console.log(`✅ Found ${allSubs?.length || 0} total subscriptions`);
    if (allSubs && allSubs.length > 0) {
      console.log("📋 Subscriptions:", JSON.stringify(allSubs, null, 2));
    }
    console.log();
  }

  // Test 2: Try to count all subscriptions
  console.log("🔢 Test 2: Counting all subscriptions...");
  const { count: totalCount, error: countError1 } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true });
  
  if (countError1) {
    console.error("❌ Error counting subscriptions:", countError1);
  } else {
    console.log(`✅ Total subscriptions count: ${totalCount}`);
  }
  console.log();

  // Test 3: Count OG lifetime subscriptions
  console.log("🎯 Test 3: Counting OG lifetime subscriptions...");
  const { count: ogCount, error: countError2 } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('plan_id', 'og_lifetime');
  
  if (countError2) {
    console.error("❌ Error counting OG lifetime:", countError2);
  } else {
    console.log(`✅ OG lifetime subscriptions: ${ogCount}`);
  }
  console.log();

  // Test 4: Count active OG lifetime subscriptions
  console.log("✅ Test 4: Counting ACTIVE OG lifetime subscriptions...");
  const { count: activeOgCount, error: countError3 } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('plan_id', 'og_lifetime')
    .eq('status', 'active');
  
  if (countError3) {
    console.error("❌ Error counting active OG lifetime:", countError3);
  } else {
    console.log(`✅ Active OG lifetime subscriptions: ${activeOgCount}`);
    console.log(`📊 Remaining slots: ${100 - (activeOgCount || 0)}`);
  }
  console.log();

  // Test 5: Check RLS policies on subscriptions table
  console.log("🔒 Test 5: Checking RLS status...");
  const { data: rlsData, error: rlsError } = await supabase
    .rpc('check_table_rls', { p_table_name: 'subscriptions' })
    .single();
  
  if (rlsError) {
    console.log("⚠️ Could not check RLS (function may not exist)");
  } else {
    console.log("RLS Status:", rlsData);
  }
  console.log();

  // Summary
  console.log("=" .repeat(60));
  console.log("📊 SUMMARY");
  console.log("=" .repeat(60));
  console.log(`Total subscriptions: ${totalCount ?? 'ERROR'}`);
  console.log(`OG lifetime subscriptions: ${ogCount ?? 'ERROR'}`);
  console.log(`Active OG lifetime: ${activeOgCount ?? 'ERROR'}`);
  console.log(`Slots remaining: ${activeOgCount !== null ? 100 - activeOgCount : 'ERROR'}`);
  console.log();

  if (readError || countError1 || countError2 || countError3) {
    console.log("⚠️ ISSUES DETECTED:");
    console.log("- RLS policies might be blocking the count query");
    console.log("- The anon key might not have permission to count subscriptions");
    console.log("- Consider adding a public RLS policy for counting");
    console.log();
    console.log("💡 SOLUTION:");
    console.log("Run this SQL to allow public counting (read-only):");
    console.log(`
CREATE POLICY "Allow public to count subscriptions"
ON subscriptions
FOR SELECT
TO public
USING (true);
    `);
  }
}

debugSubscriptions().catch(console.error);

