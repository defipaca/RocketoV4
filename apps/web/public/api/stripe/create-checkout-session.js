// Stripe API endpoint - to be deployed as serverless function
// This is a template for Vercel/Netlify deployment

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const { priceId, startupId, planId, successUrl, cancelUrl } = req.body;

    // Price mapping for Stripe
    const priceMapping = {
      'price_starter_monthly': process.env.STRIPE_PRICE_STARTER_MONTHLY,
      'price_og_lifetime': process.env.STRIPE_PRICE_OG_LIFETIME,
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

    res.status(200).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
}

