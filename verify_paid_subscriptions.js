// Verify which subscriptions are actually paid in Stripe
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_live_kniq2ejBIEsdQ8sx');

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function verifyPaidSubscriptions() {
  console.log("🔍 Verifying which OG Lifetime subscriptions are actually paid...\n");

  // Get all OG lifetime subscriptions from database
  const { data: subs, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('plan_id', 'og_lifetime')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("❌ Error fetching subscriptions:", error);
    return;
  }

  console.log(`📋 Found ${subs.length} OG lifetime subscriptions in database\n`);

  const results = [];

  for (const sub of subs) {
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Checking subscription: ${sub.id}`);
    console.log(`Startup ID: ${sub.startup_id}`);
    console.log(`Created: ${sub.created_at}`);
    console.log(`Current Status: ${sub.status}`);
    console.log(`Stripe Customer: ${sub.stripe_customer_id || 'None'}`);

    let isPaid = false;
    let stripeInfo = null;

    // Check if this has a Stripe customer ID
    if (sub.stripe_customer_id) {
      try {
        // Get recent payments for this customer
        const payments = await stripe.paymentIntents.list({
          customer: sub.stripe_customer_id,
          limit: 10,
        });

        console.log(`\nStripe Payments for this customer:`);
        
        if (payments.data.length === 0) {
          console.log("  ⚠️  No payments found");
        } else {
          payments.data.forEach((payment, i) => {
            const succeeded = payment.status === 'succeeded';
            const amount = (payment.amount / 100).toFixed(2);
            console.log(`  ${i + 1}. ${succeeded ? '✅' : '❌'} ${payment.status} - $${amount} - ${new Date(payment.created * 1000).toISOString()}`);
            
            if (succeeded && payment.amount === 9900) { // $99.00
              isPaid = true;
              stripeInfo = {
                paymentId: payment.id,
                amount: amount,
                created: new Date(payment.created * 1000).toISOString(),
                status: payment.status
              };
            }
          });
        }
      } catch (stripeError) {
        console.log(`  ⚠️  Could not fetch Stripe data: ${stripeError.message}`);
      }
    } else {
      console.log("  ⚠️  No Stripe customer ID (likely abandoned checkout)");
    }

    results.push({
      subscriptionId: sub.id,
      startupId: sub.startup_id,
      createdAt: sub.created_at,
      currentStatus: sub.status,
      isPaid,
      stripeInfo,
      action: isPaid ? '✅ KEEP & ACTIVATE' : '🗑️  DELETE (unpaid/test)'
    });

    console.log(`\n${isPaid ? '✅ PAID' : '❌ UNPAID'} - ${isPaid ? 'Keep this one!' : 'Can be deleted'}`);
  }

  // Summary
  console.log("\n\n");
  console.log("=" .repeat(80));
  console.log("📊 SUMMARY");
  console.log("=" .repeat(80));

  const paidCount = results.filter(r => r.isPaid).length;
  const unpaidCount = results.filter(r => !r.isPaid).length;

  console.log(`\nTotal subscriptions: ${results.length}`);
  console.log(`✅ Actually paid: ${paidCount}`);
  console.log(`❌ Unpaid/test: ${unpaidCount}`);
  console.log();

  if (paidCount > 0) {
    console.log("✅ PAID SUBSCRIPTIONS (keep these):");
    results.filter(r => r.isPaid).forEach((r, i) => {
      console.log(`\n${i + 1}. Subscription ID: ${r.subscriptionId}`);
      console.log(`   Startup ID: ${r.startupId}`);
      console.log(`   Created: ${r.createdAt}`);
      console.log(`   Stripe Payment: $${r.stripeInfo.amount} - ${r.stripeInfo.status}`);
    });
    console.log();
  }

  if (unpaidCount > 0) {
    console.log("\n❌ UNPAID SUBSCRIPTIONS (can be deleted):");
    results.filter(r => !r.isPaid).forEach((r, i) => {
      console.log(`\n${i + 1}. Subscription ID: ${r.subscriptionId}`);
      console.log(`   Startup ID: ${r.startupId}`);
      console.log(`   Created: ${r.createdAt}`);
    });
    console.log();
  }

  // Generate SQL to fix the database
  console.log("\n" + "=" .repeat(80));
  console.log("🔧 SQL TO FIX DATABASE");
  console.log("=" .repeat(80));
  console.log("\n-- Run this in Supabase SQL Editor:\n");

  if (paidCount > 0) {
    console.log("-- 1. Activate the paid subscription(s):");
    results.filter(r => r.isPaid).forEach((r) => {
      console.log(`UPDATE subscriptions SET status = 'active', updated_at = NOW() WHERE id = '${r.subscriptionId}';`);
    });
    console.log();
  }

  if (unpaidCount > 0) {
    console.log("-- 2. Delete the unpaid/test subscriptions:");
    results.filter(r => !r.isPaid).forEach((r) => {
      console.log(`DELETE FROM subscriptions WHERE id = '${r.subscriptionId}';`);
    });
    console.log();
  }

  console.log("-- 3. Verify the final count:");
  console.log("SELECT COUNT(*) as active_og_lifetime FROM subscriptions WHERE plan_id = 'og_lifetime' AND status = 'active';");
  console.log();
  console.log(`-- Expected result: ${paidCount} active subscription(s)`);
  console.log(`-- Counter will show: ${100 - paidCount} slots left`);
  console.log();
}

verifyPaidSubscriptions().catch(console.error);

