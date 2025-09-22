# 🚨 Stripe Webhook Fix Guide

## Problem
Your Stripe webhook endpoint `https://www.rocketo.co/api/stripe/webhook` has been failing since September 15th, 2025. This affects subscription billing and checkout processes.

## ✅ Solution Applied

### 1. **Created Missing Webhook Handler**
- ✅ Created `/api/stripe/webhook.js` - handles all Stripe events
- ✅ Processes checkout completions, subscription updates, payment failures
- ✅ Syncs subscription data to your Supabase database
- ✅ Credits startup accounts with points based on their plan

### 2. **Updated Vercel Configuration**
- ✅ Updated `vercel.json` to properly route API endpoints
- ✅ Added function configuration for webhook handler
- ✅ Set 30-second timeout for webhook processing

### 3. **Webhook Event Handling**
The webhook now handles these critical events:
- `checkout.session.completed` - Activates subscriptions
- `customer.subscription.created/updated/deleted` - Manages subscription lifecycle
- `invoice.payment_succeeded/failed` - Handles recurring payments

## 🚀 Deployment Steps

### Step 1: Deploy to Vercel
```bash
# From your project root
git add .
git commit -m "Fix: Add missing Stripe webhook handler"
git push origin main
```

### Step 2: Configure Environment Variables
Add these to your **Vercel Environment Variables**:

**Required (Missing):**
```
STRIPE_SECRET_KEY=sk_live_your_actual_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_endpoint_secret
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Already Configured:**
```
VITE_SUPABASE_URL=https://ipdeztlhknzcjjtzjpri.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_51S6V8u0xi7sQx7j21iEPjhn42daGHw0saFbt5NM8lDwW5BBuAMLNpzSgmsxYT630OWxsKbkLxFLCAeiMfwiPjWoj00TpElKOhD
```

### Step 3: Get Missing Keys

#### A. Stripe Secret Key
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Copy your **Secret key** (starts with `sk_live_`)
3. Add as `STRIPE_SECRET_KEY` in Vercel

#### B. Stripe Webhook Secret
1. Go to [Stripe Webhooks](https://dashboard.stripe.com/webhooks)
2. Find your webhook endpoint: `https://www.rocketo.co/api/stripe/webhook`
3. Click "Reveal" next to **Signing secret**
4. Copy the secret (starts with `whsec_`)
5. Add as `STRIPE_WEBHOOK_SECRET` in Vercel

#### C. Supabase Service Role Key
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Go to Settings → API
3. Copy your **service_role** key
4. Add as `SUPABASE_SERVICE_ROLE_KEY` in Vercel

### Step 4: Test the Webhook
After deployment, test the webhook:

1. **Stripe CLI Test:**
```bash
stripe listen --forward-to https://www.rocketo.co/api/stripe/webhook
stripe trigger checkout.session.completed
```

2. **Check Vercel Function Logs:**
- Go to Vercel Dashboard → Functions
- Check logs for `/api/stripe/webhook`

## 🔍 Verification

### Signs the Fix Worked:
- ✅ No more Stripe webhook failure emails
- ✅ Subscriptions sync to your database
- ✅ Users get credited with points after payment
- ✅ Webhook endpoint returns 200 status codes

### Check These:
1. **Vercel Function Logs** - Should show successful webhook processing
2. **Stripe Dashboard** - Webhook endpoint should show successful deliveries
3. **Supabase Database** - `subscriptions` table should update with new payments

## 🆘 If Still Failing

1. **Check Environment Variables** - Ensure all required vars are set
2. **Check Function Logs** - Look for specific error messages in Vercel
3. **Verify Webhook URL** - Ensure Stripe is sending to the correct endpoint
4. **Test Locally** - Use Stripe CLI to test webhook locally first

## 📞 Next Steps

1. **Deploy immediately** - The webhook has been failing for days
2. **Add environment variables** - Required for webhook to work
3. **Monitor Stripe dashboard** - Check for successful deliveries
4. **Test a subscription** - Ensure end-to-end flow works

---

**Priority: URGENT** - Deploy ASAP to restore Stripe functionality!


