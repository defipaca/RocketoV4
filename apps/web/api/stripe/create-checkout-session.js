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

    console.log('🔧 Creating Stripe checkout session:', { priceId, startupId, planId });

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

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceMapping[priceId] || priceId,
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
    res.status(500).json({ 
      error: 'Failed to create checkout session',
      details: error.message 
    });
  }
}
