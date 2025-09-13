# Production Environment Variables for Rocketo

## 🔧 **Required Environment Variables for Vercel Deployment**

### **Database & Authentication**
```
VITE_SUPABASE_URL=to sahttps://ipdeztlhknzcjjtzjpri.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o
VITE_CLERK_PUBLISHABLE_KEY=pk_test_c21hcnQtYnV6emFyZC0zNC5jbGVyay5hY2NvdW50cy5kZXYk
```

### **Payments (Stripe)**
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_51S6V8u0xi7sQx7j21iEPjhn42daGHw0saFbt5NM8lDwW5BBuAMLNpzSgmsxYT630OWxsKbkLxFLCAeiMfwiPjWoj00TpElKOhD
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_here
```

### **Analytics & Email**
```
VITE_GA_TRACKING_ID=G-E82B8333PH
VITE_EMAIL_API_KEY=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
VITE_FROM_EMAIL=rocketoco@gmail.com
```

### **Still Need to Get:**
- `CLERK_SECRET_KEY` - From Clerk dashboard
- `STRIPE_SECRET_KEY` - From Stripe dashboard
- `STRIPE_WEBHOOK_SECRET` - From Stripe webhook

## 📝 **Instructions for Vercel:**

1. **Go to Vercel Project Settings → Environment Variables**
2. **Add each variable above**
3. **Set Environment to:** Production, Preview, Development (check all)
4. **Deploy!**

## 🔒 **Security Notes:**
- VITE_* variables are public (safe to expose)
- Secret keys (CLERK_SECRET_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET) are private
- Never commit secret keys to git
- Store in Vercel environment variables only

---
*Last updated: January 2025*
