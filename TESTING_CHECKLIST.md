# 🧪 Testing Checklist for Tomorrow

**Date**: October 30, 2025  
**Status**: Ready for Testing  
**System**: Rocketo Beta Platform

---

## ⚠️ IMPORTANT: Before You Start

### Check These First:
1. **Clear browser cache** (Cmd+Shift+Delete)
2. **Login fresh** to get latest code
3. **Check console** for any errors (F12 → Console tab)

---

## ✅ Core Functionality Tests

### 1. Quest Creation (Points Quest)
**Expected**: Startup wallet should be debited, quest created successfully

- [ ] Go to Create Quest page
- [ ] Select "Points" reward type
- [ ] Enter quest details:
  - Title: Test Quest 1
  - Reward: 50 points
  - Max participants: 10
- [ ] Check "Total Budget" shows 500 points (50 × 10)
- [ ] **IMPORTANT**: Check if beta limit warning appears (if you already have 1 points quest)
- [ ] Click "Create Quest"
- [ ] **VERIFY**: Check Startup Wallet - should show 450 points (deducted 50 points)
- [ ] **VERIFY**: Look for transaction in database with description "Quest creation: Test Quest 1"

### 2. Beta Limits - Second Points Quest
**Expected**: Should show error message, quest creation should fail

- [ ] Try to create another points quest
- [ ] **VERIFY**: Error message appears: "Beta limit reached: You can only create 1 points quest during the beta period. You can create unlimited cash quests instead."
- [ ] **VERIFY**: Quest creation is blocked
- [ ] **NOTE**: This is the "1 free quest" limit - you get ONE free points quest, then must use cash

### 3. Cash Quest Creation
**Expected**: Should work without any limits

- [ ] Create a cash quest
- [ ] Enter details:
  - Title: Test Cash Quest
  - Cash amount: $5
  - Max participants: 20
- [ ] **VERIFY**: Quest creation succeeds
- [ ] **VERIFY**: No points deduction (cash quest)

### 4. Quest Completion (Points)
**Expected**: Owner wallet should be credited instantly

- [ ] Go to Community Dashboard
- [ ] Find a points quest
- [ ] Click "Start Quest"
- [ ] Submit proof (choose Simple Yes/No verification)
- [ ] Click "Submit"
- [ ] **VERIFY**: Points appear in Owner Wallet immediately
- [ ] **VERIFY**: Check transaction in database

### 5. Quest Completion (Cash)
**Expected**: Should require manual review

- [ ] Find a cash quest
- [ ] Submit proof
- [ ] **VERIFY**: Status shows "Under Review" or "Pending"
- [ ] **VERIFY**: Points are NOT credited immediately

### 6. Wallet Separation
**Expected**: Startup and Owner wallets should show different balances

#### Check Startup Wallet:
- [ ] Go to Startup Dashboard
- [ ] Open "Startup Wallet"
- [ ] **VERIFY**: Shows only startup points (for quest creation)
- [ ] **VERIFY**: Does NOT show community earnings

#### Check Owner Wallet:
- [ ] Go to Community Dashboard
- [ ] Open "Wallet" or "Points"
- [ ] **VERIFY**: Shows only community earnings (from quest completions)
- [ ] **VERIFY**: Does NOT show startup points

### 7. Points Math Verification
**Expected**: Math should add up correctly

- [ ] Check "Available Points" (current balance)
- [ ] Check "Total Earned" (lifetime earnings)
- [ ] **VERIFY**: Difference = Spent on quest creation + Other deductions
- [ ] Example: Total Earned 430 - Available 50 = 380 (spent on quests)

---

## 🎨 UI/UX Tests

### 1. Create Quest Page
- [ ] Verify "Lucky Draw" shows "❌ Disabled during beta" (red text)
- [ ] Verify "Equal Distribution" shows "❌ Disabled during beta" (red text)
- [ ] Verify only "First Come First Serve" is enabled
- [ ] Verify green info banner appears: "🔒 Distribution method locked to First Come First Serve during beta"

### 2. Budget Calculation
- [ ] Enter reward amount: 25 points
- [ ] Enter max participants: 20
- [ ] **VERIFY**: Total budget shows 500 points (25 × 20)
- [ ] Change participants to 10
- [ ] **VERIFY**: Total budget shows 250 points (25 × 10)

### 3. Beta Limit Messages
- [ ] Check if beta limit info panel appears
- [ ] **VERIFY**: Shows "1 points quest + unlimited cash quests during beta"

---

## 🔍 Edge Cases to Test

### 1. Insufficient Points
- [ ] Try to create quest requiring more points than available
- [ ] **VERIFY**: Error message appears
- [ ] **VERIFY**: Quest creation is blocked

### 2. Multiple Quest Completions
- [ ] Complete multiple quests
- [ ] **VERIFY**: Each completion adds points correctly
- [ ] **VERIFY**: Total earned increases correctly

### 3. Quest Full
- [ ] Complete a quest that's already full
- [ ] **VERIFY**: Appropriate error or warning appears

---

## 🐛 Error Scenarios

### If You See Errors:

#### "Oops! Something went wrong"
- [ ] Check browser console (F12)
- [ ] Look for red error messages
- [ ] Note down the error text
- [ ] Check network tab for failed requests

#### Points Not Credited
- [ ] Check if submission was approved
- [ ] Check transaction history in database
- [ ] Verify wallet separation (check correct wallet)

#### Quest Creation Failed
- [ ] Check if beta limit reached
- [ ] Verify sufficient points in startup wallet
- [ ] Check console for specific error message

---

## 📊 Database Verification (Optional)

If you want to verify in the database:

```sql
-- Check startup wallet
SELECT * FROM wallets WHERE user_id = 'YOUR_STARTUP_ID';

-- Check owner wallet  
SELECT * FROM wallets WHERE user_id = 'YOUR_USER_ID';

-- Check recent transactions
SELECT * FROM transactions 
WHERE user_id = 'YOUR_USER_ID' 
ORDER BY created_at DESC 
LIMIT 10;

-- Check campaign creation
SELECT * FROM campaigns 
WHERE startup_id = 'YOUR_STARTUP_ID' 
ORDER BY created_at DESC 
LIMIT 5;
```

---

## ✅ Success Criteria

**The system is working correctly if:**

1. ✅ Quest creation debits from startup wallet
2. ✅ Quest completion credits to owner wallet
3. ✅ Startup and owner wallets are properly separated
4. ✅ Beta limits are enforced (1 points quest max)
5. ✅ Cash quests are unlimited
6. ✅ Only FCFS distribution method is enabled
7. ✅ Points-only quests are auto-approved
8. ✅ Cash quests require manual review
9. ✅ Points math adds up correctly
10. ✅ No errors in console

---

## 📝 Notes While Testing

**Document any issues you find:**

- Note the exact steps to reproduce
- Take screenshots if possible
- Check console for error messages
- Check network tab for failed requests
- Note your expectations vs actual behavior

---

## 🎉 Expected Result

**If everything works:**
- ✅ You should see "perfect! 🎉" in your morning greeting
- ✅ All quest creation/completion flows should work smoothly
- ✅ Wallet separation should be clear and correct
- ✅ No points mixing between business and personal

**If anything is wrong:**
- 🔧 I'll need to fix it based on your feedback
- 📝 Detailed error reports help me fix issues faster

---

**Good luck with testing! 🚀**
