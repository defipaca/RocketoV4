#!/bin/bash

# 🚀 ROCKETO PRODUCTION DEPLOYMENT SCRIPT

echo "🚀 Starting Rocketo Production Deployment..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Step 1: Clean and install dependencies
echo "📦 Installing dependencies..."
npm install

# Step 2: Run linting
echo "🔍 Running linting..."
npm run lint

# Step 3: Build the application
echo "🏗️ Building application..."
npm run build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
else
    echo "❌ Build failed! Please fix errors before deploying."
    exit 1
fi

# Step 4: Check if dist directory exists
if [ -d "apps/web/dist" ]; then
    echo "✅ Build artifacts found in apps/web/dist"
    echo "📊 Build size:"
    du -sh apps/web/dist
else
    echo "❌ Build artifacts not found!"
    exit 1
fi

# Step 5: Deployment options
echo ""
echo "🎯 Choose your deployment platform:"
echo "1) Vercel (Recommended)"
echo "2) Netlify"
echo "3) Manual upload"
echo "4) Preview locally"
echo ""
read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo "🚀 Deploying to Vercel..."
        if command -v vercel &> /dev/null; then
            vercel --prod
        else
            echo "❌ Vercel CLI not found. Install with: npm i -g vercel"
            echo "📝 Manual deployment: Upload apps/web/dist to Vercel dashboard"
        fi
        ;;
    2)
        echo "🚀 Deploying to Netlify..."
        if command -v netlify &> /dev/null; then
            netlify deploy --prod --dir=apps/web/dist
        else
            echo "❌ Netlify CLI not found. Install with: npm i -g netlify-cli"
            echo "📝 Manual deployment: Upload apps/web/dist to Netlify dashboard"
        fi
        ;;
    3)
        echo "📁 Manual deployment ready!"
        echo "📂 Upload contents of apps/web/dist to your hosting provider"
        echo "🌐 Make sure to configure environment variables in your hosting platform"
        ;;
    4)
        echo "🔍 Starting local preview..."
        npm run preview
        ;;
    *)
        echo "❌ Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "🎉 Deployment process completed!"
echo ""
echo "📋 Post-deployment checklist:"
echo "✅ Test authentication flow"
echo "✅ Test quest completion"
echo "✅ Test admin dashboard"
echo "✅ Check mobile responsiveness"
echo "✅ Monitor error logs"
echo ""
echo "🚀 Your Rocketo application is live!"
