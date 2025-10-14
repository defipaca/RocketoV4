// Fix incomplete OG lifetime subscriptions
// These were created before the webhook fix, so they need to be updated to 'active'
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
// Use service role key for admin operations
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || prompt("Enter SUPABASE_SERVICE_ROLE_KEY: ");

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixIncompleteSubscriptions() {
  console.log("🔧 Fixing incomplete OG lifetime subscriptions...\n");

  // Get all incomplete OG lifetime subscriptions
  const { data: incompleteSubs, error: fetchError } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('plan_id', 'og_lifetime')
    .eq('status', 'incomplete');

  if (fetchError) {
    console.error("❌ Error fetching subscriptions:", fetchError);
    return;
  }

  console.log(`📋 Found ${incompleteSubs.length} incomplete OG lifetime subscriptions\n`);

  if (incompleteSubs.length === 0) {
    console.log("✅ No incomplete subscriptions to fix!");
    return;
  }

  // Show details
  console.log("Subscriptions to update:");
  incompleteSubs.forEach((sub, i) => {
    console.log(`${i + 1}. ID: ${sub.id}, Startup: ${sub.startup_id}, Created: ${sub.created_at}`);
  });
  console.log();

  // Ask for confirmation
  console.log("⚠️  This will update these subscriptions to 'active' status.");
  console.log("⚠️  This means they will count towards the 100 slot limit.");
  console.log();
  
  // For now, let's just show what would happen
  console.log("🔍 ANALYSIS:");
  console.log(`- Currently showing: 100 slots left (0 active)`);
  console.log(`- After update: ${100 - incompleteSubs.length} slots left (${incompleteSubs.length} active)`);
  console.log();

  // Prompt for confirmation
  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.question('Do you want to proceed with updating these to active? (yes/no): ', async (answer) => {
    if (answer.toLowerCase() !== 'yes') {
      console.log("❌ Cancelled. No changes made.");
      rl.close();
      return;
    }

    console.log("\n🚀 Updating subscriptions...\n");

    // Update all to active
    const { data: updated, error: updateError } = await supabase
      .from('subscriptions')
      .update({ 
        status: 'active',
        updated_at: new Date().toISOString()
      })
      .eq('plan_id', 'og_lifetime')
      .eq('status', 'incomplete')
      .select();

    if (updateError) {
      console.error("❌ Error updating subscriptions:", updateError);
      rl.close();
      return;
    }

    console.log(`✅ Successfully updated ${updated.length} subscriptions to active!\n`);

    // Verify the count
    const { count: activeCount, error: countError } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('plan_id', 'og_lifetime')
      .eq('status', 'active');

    if (!countError) {
      console.log("📊 FINAL COUNT:");
      console.log(`- Active OG lifetime subscriptions: ${activeCount}`);
      console.log(`- Remaining slots: ${100 - (activeCount || 0)}`);
      console.log();
      console.log("✅ Counter will now show correct value on next page load!");
    }

    rl.close();
  });
}

fixIncompleteSubscriptions().catch(console.error);

