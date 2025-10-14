// Check Stripe for actual successful $99 payments
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_live_kniq2ejBIEsdQ8sx');

async function checkStripePayments() {
  console.log("🔍 Checking Stripe for OG Lifetime payments ($99)...\n");

  try {
    // Get recent successful payments
    const payments = await stripe.paymentIntents.list({
      limit: 50,
    });

    console.log(`📋 Found ${payments.data.length} total payment intents in Stripe\n`);

    // Filter for $99 payments (OG Lifetime)
    const ogPayments = payments.data.filter(p => p.amount === 9900);
    
    console.log(`💰 Found ${ogPayments.length} payments for $99 (OG Lifetime):\n`);

    if (ogPayments.length === 0) {
      console.log("❌ No $99 payments found in Stripe!");
      console.log("⚠️  Either:");
      console.log("   1. The payment was in test mode (not live mode)");
      console.log("   2. The payment was refunded/canceled");
      console.log("   3. Using wrong Stripe account");
      return;
    }

    ogPayments.forEach((payment, i) => {
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`Payment ${i + 1}:`);
      console.log(`  Status: ${payment.status === 'succeeded' ? '✅' : '❌'} ${payment.status}`);
      console.log(`  Amount: $${(payment.amount / 100).toFixed(2)}`);
      console.log(`  Created: ${new Date(payment.created * 1000).toISOString()}`);
      console.log(`  Payment ID: ${payment.id}`);
      console.log(`  Customer: ${payment.customer || 'No customer ID'}`);
      console.log(`  Email: ${payment.receipt_email || 'No email'}`);
      console.log(`  Description: ${payment.description || 'No description'}`);
      console.log(`  Metadata:`, payment.metadata);
      console.log();
    });

    // Count successful payments
    const successfulPayments = ogPayments.filter(p => p.status === 'succeeded');
    
    console.log("\n" + "=" .repeat(60));
    console.log("📊 SUMMARY");
    console.log("=" .repeat(60));
    console.log(`Total $99 payments: ${ogPayments.length}`);
    console.log(`✅ Succeeded: ${successfulPayments.length}`);
    console.log(`❌ Failed/other: ${ogPayments.length - successfulPayments.length}`);
    console.log();

    if (successfulPayments.length > 0) {
      console.log("✅ SUCCESSFUL PAYMENTS:");
      successfulPayments.forEach((p, i) => {
        console.log(`\n${i + 1}. Payment ID: ${p.id}`);
        console.log(`   Amount: $${(p.amount / 100).toFixed(2)}`);
        console.log(`   Date: ${new Date(p.created * 1000).toLocaleString()}`);
        console.log(`   Customer: ${p.customer || 'None'}`);
        console.log(`   Email: ${p.receipt_email || 'None'}`);
      });
      console.log();

      console.log("⚠️  PROBLEM: We have successful Stripe payments but no matching active subscriptions in database!");
      console.log("This means the webhook didn't fire or failed.");
      console.log();
      console.log("💡 SOLUTION: Manually create subscription records for these payments");
    }

    // Check checkout sessions
    console.log("\n" + "=" .repeat(60));
    console.log("🔍 Checking Checkout Sessions...");
    console.log("=" .repeat(60));
    
    const sessions = await stripe.checkout.sessions.list({
      limit: 50,
    });

    console.log(`\nFound ${sessions.data.length} checkout sessions\n`);

    const completedSessions = sessions.data.filter(s => 
      s.payment_status === 'paid' && 
      s.amount_total === 9900
    );

    console.log(`✅ Completed $99 sessions: ${completedSessions.length}\n`);

    if (completedSessions.length > 0) {
      completedSessions.forEach((session, i) => {
        console.log(`Session ${i + 1}:`);
        console.log(`  Session ID: ${session.id}`);
        console.log(`  Customer: ${session.customer}`);
        console.log(`  Email: ${session.customer_details?.email || 'None'}`);
        console.log(`  Payment Status: ${session.payment_status}`);
        console.log(`  Amount: $${(session.amount_total / 100).toFixed(2)}`);
        console.log(`  Mode: ${session.mode}`);
        console.log(`  Created: ${new Date(session.created * 1000).toLocaleString()}`);
        console.log(`  Metadata:`, session.metadata);
        console.log();
      });
    }

  } catch (error) {
    console.error("❌ Error checking Stripe:", error.message);
  }
}

checkStripePayments().catch(console.error);

