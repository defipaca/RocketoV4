// Simple test endpoint to debug Stripe configuration
export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    console.log('🔧 Test endpoint called');
    
    // Check environment variables
    const envCheck = {
      STRIPE_SECRET_KEY: !!process.env.STRIPE_SECRET_KEY,
      NODE_ENV: process.env.NODE_ENV,
      VERCEL: !!process.env.VERCEL,
      VERCEL_ENV: process.env.VERCEL_ENV
    };
    
    console.log('🔧 Environment check:', envCheck);
    
    // Test Stripe import
    let stripe;
    try {
      const Stripe = (await import('stripe')).default;
      stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_live_kniq2ejBIEsdQ8sx');
      console.log('✅ Stripe imported successfully');
    } catch (stripeError) {
      console.error('❌ Stripe import failed:', stripeError);
      return res.status(500).json({ 
        error: 'Stripe import failed',
        details: stripeError.message,
        envCheck
      });
    }
    
    // Test basic Stripe operation
    try {
      const balance = await stripe.balance.retrieve();
      console.log('✅ Stripe balance retrieved:', balance);
      
      res.status(200).json({
        success: true,
        message: 'Stripe is working correctly',
        envCheck,
        balance: {
          available: balance.available,
          pending: balance.pending
        }
      });
    } catch (stripeError) {
      console.error('❌ Stripe API call failed:', stripeError);
      res.status(500).json({
        error: 'Stripe API call failed',
        details: stripeError.message,
        type: stripeError.type,
        code: stripeError.code,
        envCheck
      });
    }
    
  } catch (error) {
    console.error('❌ Test endpoint error:', error);
    res.status(500).json({
      error: 'Test endpoint failed',
      details: error.message,
      stack: error.stack
    });
  }
}
