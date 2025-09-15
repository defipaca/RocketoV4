# 🚀 Vercel Environment Variables Setup

## Required Environment Variables for Email Service

You need to add these environment variables to your Vercel project:

### 1. Go to Vercel Dashboard
- Visit: https://vercel.com/dashboard
- Select your Rocketo project
- Go to "Settings" → "Environment Variables"

### 2. Add These Variables:

```
SENDGRID_API_KEY = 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
FROM_EMAIL = rocketoco@gmail.com
```

### 3. Environment Settings:
- **Environment**: Production, Preview, Development (select all)
- **Save** the variables

### 4. Redeploy:
After adding the environment variables, you need to redeploy your project:
- Go to "Deployments" tab
- Click "Redeploy" on the latest deployment

## ✅ What This Fixes:

- **CORS Issues**: Email service now runs server-side
- **Security**: API keys are hidden from client-side code
- **Reliability**: Proper error handling and logging
- **Production Ready**: Works on Vercel's serverless functions

## 🧪 Testing:

After redeployment, the email test button should work properly and send emails to yunhanwongg@gmail.com

## 📧 API Endpoint:

The new email API is available at: `/api/send-email`

**Request Format:**
```json
{
  "type": "welcome",
  "recipient": { "email": "user@example.com", "name": "User Name" },
  "userRole": "community",
  "firstName": "User"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully"
}
```
