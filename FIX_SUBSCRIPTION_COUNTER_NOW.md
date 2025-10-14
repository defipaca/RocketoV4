# 🔧 Fix OG Subscription Counter - Action Required

## 🐛 Problem Identified

Your counter shows "100 slots left" because:
- You have **8 subscriptions** in the database
- BUT they all have `status: "incomplete"` instead of `status: "active"`
- The counter correctly queries for `status = 'active'`, finding **0** subscriptions
- Result: 100 - 0 = **100 slots left** (incorrect!)

## ✅ Root Cause Fixed

The Stripe webhook wasn't detecting that OG Lifetime is a **one-time payment** (not recurring subscription), so it was setting status to "incomplete" instead of "active".

**Fix deployed:** Webhook now checks `session.mode === 'payment'` and sets status to "active" immediately.

---

## 🚀 Steps to Fix (Choose One)

### Option 1: SQL in Supabase Dashboard (EASIEST)

1. Go to: https://supabase.com/dashboard/project/ipdeztlhknzcjjtzjpri/sql
2. Run this SQL:

```sql
-- Update all incomplete og_lifetime subscriptions to active
UPDATE subscriptions
SET 
  status = 'active',
  updated_at = NOW()
WHERE 
  plan_id = 'og_lifetime' 
  AND status = 'incomplete';

-- Verify the count
SELECT COUNT(*) as active_og_lifetime_count
FROM subscriptions
WHERE plan_id = 'og_lifetime' AND status = 'active';
```

3. ✅ Done! The counter will now show: **92 slots left** (100 - 8 = 92)

---

### Option 2: Command Line Script

```bash
cd /Users/yh/Desktop/Rocketo-main
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key node fix_incomplete_subscriptions.js
```

---

## 🧪 How to Verify the Fix

### 1. Check Database
```bash
node debug_subscriptions.js
```

Should show:
```
Active OG lifetime subscriptions: 8
Slots remaining: 92
```

### 2. Visit Production
Go to: https://www.rocketo.co/startup/subscribe

Should show: **"Only 92 slots left!"** (or however many active subscriptions you have)

---

## 📊 Current Database State

```
Total subscriptions: 8
Status breakdown:
  - incomplete: 8
  - active: 0

After fix:
  - incomplete: 0
  - active: 8
  
Counter display:
  - Before: "100 slots left" ❌
  - After: "92 slots left" ✅
```

---

## 🔮 Future Purchases

With the webhook fix deployed:
- ✅ New OG purchases will automatically get `status: 'active'`
- ✅ Counter will update immediately
- ✅ No manual intervention needed

---

## ⚠️ Important Notes

1. **Only update subscriptions that were actually paid**
   - If some of those 8 are test/unpaid, you may want to delete them first
   - Check Stripe dashboard to see which are real payments

2. **Verify in Stripe**
   - Go to: https://dashboard.stripe.com/payments
   - Check which payments succeeded
   - Match payment count with subscription count

3. **If counts don't match:**
   ```sql
   -- See all subscriptions with details
   SELECT * FROM subscriptions 
   WHERE plan_id = 'og_lifetime' 
   ORDER BY created_at DESC;
   
   -- Delete test/unpaid subscriptions if needed
   DELETE FROM subscriptions 
   WHERE id = 'subscription-id-here' 
   AND status = 'incomplete';
   ```

---

## 🎯 Quick Fix Command

**Just run this SQL in Supabase:**

```sql
UPDATE subscriptions SET status = 'active', updated_at = NOW() 
WHERE plan_id = 'og_lifetime' AND status = 'incomplete';
```

**That's it!** 🎉

The counter will immediately show the correct number on the next page load.

---

## ✅ Checklist

- [x] Webhook fix deployed (automatically via git push)
- [ ] Run SQL to update existing subscriptions
- [ ] Verify counter shows correct number
- [ ] Test new purchase updates counter

---

## 🆘 If Still Not Working

Check browser console on `/startup/subscribe` page:
```javascript
// You should see:
"✅ OG lifetime slots: { totalSlots: 100, usedSlots: 8, remainingSlots: 92 }"
```

If you see an error, it might be an RLS policy issue. Let me know and I'll add a public read policy.

