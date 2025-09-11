# Stripe Integration Setup Guide

## 🎯 Overview
This guide explains how to set up Stripe for both subscription payments and P2P cash payouts in Rocketo.

## 📋 Prerequisites
1. Stripe account (test and live)
2. Vercel/Netlify account for serverless functions
3. Environment variables configured

## 🔧 Environment Variables Needed

Add these to your `.env` file:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Price IDs
STRIPE_PRICE_STARTER_MONTHLY=price_1234567890
STRIPE_PRICE_OG_LIFETIME=price_0987654321
```

## 💰 Pricing Setup

### 1. Create Products in Stripe Dashboard

**Starter Plan**
- Name: "Rocketo Starter Plan"
- Type: Recurring
- Price: $49/month
- Copy the Price ID to `STRIPE_PRICE_STARTER_MONTHLY`

**OG Lifetime Access**
- Name: "Rocketo OG Lifetime Access"
- Type: One-time payment
- Price: $297
- Copy the Price ID to `STRIPE_PRICE_OG_LIFETIME`

### 2. Deploy Serverless Function

The Stripe API endpoint is in `/apps/web/public/api/stripe/create-checkout-session.js`

**For Vercel:**
```bash
vercel --prod
```

**For Netlify:**
Move the file to `netlify/functions/` and deploy.

## 🔄 P2P Cash Functionality

The same Stripe integration handles:
1. **Subscription payments** (monthly/lifetime)
2. **P2P cash transfers** (community member payouts)
3. **Wallet withdrawals** (points to cash conversion)

### Stripe Connect Setup for P2P
1. Enable Stripe Connect in dashboard
2. Set up Express accounts for users
3. Handle transfers between platform and users

## 🎯 Current Implementation

### Pricing Plans
- **Beta Free**: $0 - Basic access with 1 quest
- **OG Lifetime**: $297 (was $997) - 70% off beta pricing
- **Enterprise**: Coming soon - Custom pricing

### Payment Flow
1. User clicks "Get OG Access" 
2. Redirects to `/startup/subscribe?plan=og_lifetime`
3. Creates Stripe checkout session
4. Processes payment via Stripe
5. Updates subscription status in database
6. Enables premium features

## 🚀 Benefits of This Setup

1. **Scalable**: Handles both subscriptions and P2P transfers
2. **Secure**: All payments processed by Stripe
3. **Beta-Ready**: Fallback for development/demo
4. **Future-Proof**: Easy to add more plans and features

## 📊 Analytics Integration

All pricing clicks are tracked with:
- Plan name
- Price
- User type
- Conversion funnel

This data helps optimize pricing and conversion rates during beta.

