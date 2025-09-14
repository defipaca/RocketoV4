// Vercel Serverless Function for Stripe Checkout
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_live_kniq2ejBIEsdQ8sx');

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { priceId, startupId, planId, successUrl, cancelUrl } = req.body;

    console.log('🔧 Creating Stripe checkout session:', { 
      priceId, 
      startupId, 
      planId, 
      successUrl, 
      cancelUrl,
      body: req.body 
    });

    // Test Stripe connection
    console.log('🔧 Testing Stripe connection...');
    try {
      const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_live_kniq2ejBIEsdQ8sx';
      console.log('🔧 Using Stripe key:', stripeKey.substring(0, 20) + '...');
      
      // Test if we can create a simple customer to verify the key works
      const testCustomer = await stripe.customers.create({
        email: 'test@example.com',
        name: 'Test Customer'
      });
      console.log('✅ Stripe connection test successful, customer ID:', testCustomer.id);
      
      // Delete the test customer
      await stripe.customers.del(testCustomer.id);
      console.log('✅ Test customer deleted');
    } catch (stripeTestError) {
      console.error('❌ Stripe connection test failed:', stripeTestError);
      throw new Error(`Stripe connection failed: ${stripeTestError.message}`);
    }

    // Check slot availability for OG Lifetime Access
    if (planId === 'og_lifetime') {
      // In production, you would check your database for current subscription count
      // For now, we'll implement a simple check
      const maxSlots = 100;
      const currentSubscriptions = 0; // This should be fetched from your database
      
      if (currentSubscriptions >= maxSlots) {
        return res.status(400).json({ 
          error: 'OG Lifetime Access is sold out. All 100 slots have been claimed.' 
        });
      }
    }

    // Price mapping for Stripe - Your actual Price IDs
    const priceMapping = {
      'price_og_lifetime': 'price_1S6Vyt0xi7sQx7j2t8FZAGcu', // OG Lifetime Access
    };

    const actualPriceId = priceMapping[priceId] || priceId;
    console.log('🔧 Using Stripe price ID:', actualPriceId);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: actualPriceId,
          quantity: 1,
        },
      ],
      mode: planId === 'og_lifetime' ? 'payment' : 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        startupId,
        planId,
      },
      customer_email: req.headers['customer-email'], // Pass from frontend
    });

    console.log('✅ Stripe checkout session created:', session.id);

    res.status(200).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('❌ Stripe error:', error);
    console.error('❌ Error details:', {
      message: error.message,
      type: error.type,
      code: error.code,
      stack: error.stack
    });
    
    res.status(500).json({ 
      error: 'Failed to create checkout session',
      details: error.message,
      type: error.type,
      code: error.code
    });
  }
}
