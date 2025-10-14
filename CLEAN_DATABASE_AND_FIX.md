# 🧹 Clean Database & Fix OG Counter

## 🔍 What We Found

**Database:** 8 subscriptions (all abandoned checkouts - no Stripe customer ID)  
**Reality:** You say only 1 person actually paid  
**Problem:** The paid customer is NOT in the database (webhook failed or never fired)

---

## 🎯 Two-Step Fix

### Step 1: Clean Up Abandoned Checkouts

**Run this SQL in Supabase:**

```sql
-- Delete all 8 abandoned checkouts (no Stripe customer ID = not paid)
DELETE FROM subscriptions 
WHERE plan_id = 'og_lifetime' 
AND stripe_customer_id IS NULL;

-- Verify cleanup
SELECT COUNT(*) FROM subscriptions WHERE plan_id = 'og_lifetime';
-- Should show: 0
```

---

### Step 2: Find Your Real Paid Customer

#### Option A: Check Stripe Dashboard

1. Go to: https://dashboard.stripe.com/payments
2. Filter by:
   - Amount: $99.00
   - Status: Succeeded
3. Find the successful payment
4. Note down:
   - Customer ID (starts with `cus_`)
   - Payment Intent ID (starts with `pi_`)
   - Customer email
   - Date

#### Option B: Check Your Own Records

- Who paid you $99?
- What's their email?
- When did they pay?

---

### Step 3: Manually Create the Subscription

Once you have the customer details from Stripe, run this SQL:

```sql
-- Create subscription for the paid customer
INSERT INTO subscriptions (
  startup_id,
  stripe_customer_id,
  plan_id,
  status,
  created_at,
  updated_at
) VALUES (
  'THEIR_STARTUP_ID',  -- ⚠️ Get this from startup_profiles table
  'cus_XXXXX',          -- ⚠️ Get from Stripe dashboard
  'og_lifetime',
  'active',
  NOW(),
  NOW()
);

-- Verify
SELECT * FROM subscriptions WHERE plan_id = 'og_lifetime' AND status = 'active';
-- Should show 1 subscription

SELECT COUNT(*) as remaining_slots 
FROM (SELECT 100 - COUNT(*) as slots FROM subscriptions WHERE plan_id = 'og_lifetime' AND status = 'active') as calc;
-- Should show: 99 slots remaining
```

---

## 🔍 How to Find Their Startup ID

```sql
-- If you know their email:
SELECT sp.id, sp.name, up.email 
FROM startup_profiles sp
JOIN user_profiles up ON sp.owner_user_id = up.user_id
WHERE up.email = 'customer@email.com';

-- Or see all startups:
SELECT sp.id, sp.name, sp.created_at, up.email
FROM startup_profiles sp
LEFT JOIN user_profiles up ON sp.owner_user_id = up.user_id
ORDER BY sp.created_at DESC;
```

---

## 🚀 Quick Fix (If You Don't Care About Details)

If you just want the counter to show "99 slots left":

```sql
-- 1. Clean up
DELETE FROM subscriptions WHERE plan_id = 'og_lifetime';

-- 2. Create a dummy active subscription
INSERT INTO subscriptions (
  startup_id,
  plan_id,
  status,
  created_at,
  updated_at
) VALUES (
  (SELECT id FROM startup_profiles LIMIT 1),  -- Uses any startup
  'og_lifetime',
  'active',
  NOW(),
  NOW()
);

-- 3. Verify
SELECT COUNT(*) FROM subscriptions WHERE plan_id = 'og_lifetime' AND status = 'active';
-- Should show: 1

-- Counter will now show: 99 slots left ✅
```

---

## 🐛 Why This Happened

1. **Abandoned Checkouts:** When users click "Subscribe" but don't complete payment, a subscription record is created with `status: 'incomplete'`

2. **Webhook Failure:** When the 1 person paid, the Stripe webhook either:
   - Didn't fire
   - Failed to execute
   - Hit an error and didn't create the subscription

3. **No Stripe Customer ID:** The 8 existing records have no `stripe_customer_id`, meaning they never reached Stripe checkout

---

## ✅ Prevention (Already Fixed)

The webhook has been updated to:
- ✅ Detect one-time payments correctly
- ✅ Set status to 'active' immediately
- ✅ Only create records for completed payments

**Future purchases will work correctly!**

---

## 🧪 Test the Fix

1. Clean database (delete all 8)
2. Create 1 active subscription for your paid customer
3. Visit: https://www.rocketo.co/startup/subscribe
4. Should show: **"Only 99 slots left!"** ✅

---

## 💡 Recommendation

**Do this:**

```sql
-- Step 1: Clean everything
DELETE FROM subscriptions WHERE plan_id = 'og_lifetime';

-- Step 2: Add 1 active subscription for your real customer
-- (Use their actual startup_id if you know it)
INSERT INTO subscriptions (
  startup_id,
  stripe_customer_id,
  plan_id,
  status,
  created_at,
  updated_at
) 
SELECT 
  id as startup_id,
  'cus_paid_customer' as stripe_customer_id,  -- Replace with real ID from Stripe
  'og_lifetime' as plan_id,
  'active' as status,
  NOW() as created_at,
  NOW() as updated_at
FROM startup_profiles 
WHERE owner_user_id = (
  SELECT user_id FROM user_profiles 
  WHERE email = 'CUSTOMER_EMAIL_HERE'  -- ⚠️ Replace with actual email
)
LIMIT 1;

-- Step 3: Verify
SELECT COUNT(*) FROM subscriptions WHERE plan_id = 'og_lifetime' AND status = 'active';
```

---

## 📞 Need Help?

If you can share:
1. The customer's email
2. Screenshot of Stripe payment

I can generate the exact SQL command for you!

