# 🔍 Debug Referral Code Issue

## 🧪 **Immediate Testing Steps:**

### **Step 1: Check Browser Console**
1. **Sign in** to your account
2. **Visit:** `https://www.rocketo.co/community/referrals`
3. **Open browser console** (F12 → Console tab)
4. **Look for these messages:**
   ```
   🔗 Loading referral data for user: user_xxxxx
   🔗 ReferralCard rendered with: {referralCode: "REFxxxxx", ...}
   ```

### **Step 2: Check What You See**
**Expected:**
- Referral code input field with code (e.g., `REF123ABC`)
- Copy buttons next to code and link
- Social sharing buttons (Twitter, Email)
- Stats showing 0 clicks, 0 referrals

**If you see:**
- ❌ **Loading spinner forever** → Check console for errors
- ❌ **Empty/blank code field** → Code generation failed
- ❌ **No copy buttons** → Component not rendering properly

---

## 🔧 **Quick Fix Test:**

### **Manual Code Generation:**
If the automatic generation fails, here's your manual referral code:

**Your User ID:** `{your_clerk_user_id}`
**Your Referral Code:** `REF{last_8_chars_of_user_id}`
**Your Referral Link:** `https://www.rocketo.co/?ref=REF{last_8_chars}`

### **Example:**
- User ID: `user_2abc123def456ghi`
- Referral Code: `REF456GHI`
- Referral Link: `https://www.rocketo.co/?ref=REF456GHI`

---

## 🐛 **Common Issues & Solutions:**

### **Issue 1: Code Not Generating**
**Symptoms:** Empty code field, loading forever
**Cause:** Database function calls failing
**Solution:** Fallback code should generate automatically

**Check Console For:**
```
⚠️ Database referral functions not available
🔄 Using simple referral code: REFxxxxx
```

### **Issue 2: Share Button Not Working**
**Symptoms:** Nothing happens when clicking share
**Cause:** JavaScript errors or popup blockers
**Solution:** Should fallback to copy automatically

**Check Console For:**
```
🔗 Share button clicked, referral code: REFxxxxx
📋 Falling back to copy
📋 Attempting to copy text: https://www.rocketo.co/?ref=REFxxxxx
```

### **Issue 3: Copy Buttons Not Working**
**Symptoms:** No feedback when clicking copy
**Cause:** Clipboard API issues
**Solution:** Should show alert with manual copy text

---

## 🧪 **Debug Commands:**

### **In Browser Console:**
```javascript
// Check if user is loaded
console.log('User:', window.user);

// Test manual code generation
const userId = 'your_user_id_here';
const code = `REF${userId.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()}`;
console.log('Manual code:', code);

// Test clipboard
navigator.clipboard.writeText('test').then(() => console.log('Clipboard works')).catch(e => console.log('Clipboard error:', e));
```

---

## 🚀 **What Should Work Now:**

### **✅ After Latest Deploy:**
- **Enhanced logging** - See exactly what's happening
- **Multiple fallbacks** - Code generates even if database fails
- **Better copy functionality** - Works across all browsers
- **Improved error handling** - Clear messages if something fails

### **✅ Expected Behavior:**
1. **Visit page** → See loading spinner briefly
2. **Code generates** → See `REFxxxxx` in input field
3. **Copy works** → Click copy, see checkmark
4. **Share works** → Click share, opens Twitter/Email or copies

---

## 🎯 **Next Steps:**

1. **Clear browser cache** (Ctrl+F5 or Cmd+Shift+R)
2. **Visit** `/community/referrals` again
3. **Check console** for debug messages
4. **Try copy/share buttons**

**If still not working, share the console error messages and I'll fix them immediately!**

---

*Debug guide: September 22, 2025*
