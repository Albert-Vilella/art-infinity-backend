# Art-Infinity Railway Deployment Instructions

## Overview
These instructions will help you deploy your Art-Infinity Leonardo AI backend to Railway, a beginner-friendly hosting platform. Follow each step carefully.

---

## STEP 1: Prepare Your Files

### What You Have:
- ✅ `art-infinity-railway.zip` file with the complete Railway project

### What You Need to Do:
1. **Extract the zip file** to a folder on your computer
2. You should see these files:
   - `package.json`
   - `server.js`
   - `railway.json`
   - `proxy-script.js`
   - `README.md`
   - `.gitignore`

---

## STEP 2: Create GitHub Repository

### 2.1 Create New Repository
1. Go to [github.com](https://github.com)
2. Click the **green "New"** button (or "+" → "New repository")
3. **Repository name**: `art-infinity-backend`
4. **Description**: `Leonardo AI backend for Art-Infinity`
5. **Visibility**: Keep it **Public** (easier for Railway)
6. **⚠️ IMPORTANT**: Do NOT check "Add a README file" (we have our own)
7. Click **"Create repository"**

### 2.2 Upload Files to GitHub
1. On the new repository page, click **"uploading an existing file"**
2. **Drag and drop ALL files** from the extracted `art-infinity-railway` folder
3. **Commit message**: `Initial Art-Infinity Railway backend`
4. Click **"Commit changes"**

✅ **Checkpoint**: You should now see all 6 files in your GitHub repository.

---

## STEP 3: Deploy to Railway

### 3.1 Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Click **"Start a New Project"**
3. **Sign up with GitHub** (this makes deployment easier)
4. Authorize Railway to access your GitHub account

### 3.2 Deploy Your Project
1. On Railway dashboard, click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. **Find and select** your `art-infinity-backend` repository
4. Click **"Deploy Now"**

⏳ **Wait**: Railway will automatically:
- Detect it's a Node.js project
- Install dependencies
- Start your server

This takes 2-3 minutes.

### 3.3 Check Deployment Status
1. **Look for**: ✅ "Success" status in Railway dashboard
2. **If you see errors**: Don't worry, we'll fix them in the next step

---

## STEP 4: Configure Environment Variables

### 4.1 Add Leonardo AI API Key
1. In Railway dashboard, click on your **project name**
2. Click on the **service** (should show your repository name)
3. Go to **"Variables"** tab
4. Click **"New Variable"**
5. **Variable name**: `LEONARDO_AI_API_KEY`
6. **Variable value**: [Your Leonardo AI API key]
7. Click **"Add"**

⚠️ **If you don't have a Leonardo AI API key**:
1. Go to [leonardo.ai](https://leonardo.ai)
2. Sign up for an account
3. Go to your account settings
4. Generate an API key
5. Copy it back to Railway

### 4.2 Redeploy (Important!)
1. After adding the API key, click **"Deploy"** button
2. Wait for deployment to complete (2-3 minutes)

---

## STEP 5: Get Your Railway URL

### 5.1 Generate Public URL
1. In your Railway service dashboard, go to **"Settings"**
2. Scroll down to **"Networking"**
3. Click **"Generate Domain"**
4. **Copy the generated URL** (something like: `https://art-infinity-backend-production.up.railway.app`)

✅ **Test Your Backend**:
1. Open your Railway URL in a browser
2. Add `/health` to the end (e.g., `https://your-url.railway.app/health`)
3. You should see: `{"status":"OK","timestamp":"...","service":"Art-Infinity Leonardo AI Backend"}`

---

## STEP 6: Connect to Your Website

### 6.1 Update Proxy Script
1. **Open** the `proxy-script.js` file from your extracted folder
2. **Find the line**: `const RAILWAY_BACKEND_URL = 'YOUR-RAILWAY-URL';`
3. **Replace** `YOUR-RAILWAY-URL` with your actual Railway URL
4. **Example**: `const RAILWAY_BACKEND_URL = 'https://art-infinity-backend-production.up.railway.app';`
5. **Save** the file

### 6.2 Run Proxy Script on Your Website
1. **Open** your Art-Infinity website: https://mcdtb8oq4bys.space.minimax.io
2. **Open browser developer tools**:
   - **Chrome/Edge**: Press `F12` or `Ctrl+Shift+I`
   - **Firefox**: Press `F12` or `Ctrl+Shift+K`
   - **Safari**: Press `Cmd+Option+I`
3. **Click** the "Console" tab
4. **Copy the ENTIRE contents** of your updated `proxy-script.js`
5. **Paste** it into the console and press `Enter`
6. **Look for**: ✅ "Art-Infinity Railway Proxy initialized successfully!"

---

## STEP 7: Test Everything

### 7.1 Test Image Upload
1. On your Art-Infinity website, try **uploading an image**
2. Check the browser console for messages
3. Look for: "🖼️ Image uploaded, session ID: ..."

### 7.2 Test Style Application
1. **Select a style** from the dropdown
2. **Click "APPLY STYLE"**
3. Check console for success messages

### 7.3 Test Transformation Controls
1. **Move any slider** (Expressiveness, Abstraction, etc.)
2. **Click individual "APPLY"** buttons
3. **Try "RESET"** buttons
4. Check console for responses

---

## STEP 8: Troubleshooting

### Problem: "Console shows fetch errors"
**Solution**:
1. Double-check your Railway URL in the proxy script
2. Make sure Railway service is running (green status)
3. Verify the URL ends with `/health` works

### Problem: "Railway deployment failed"
**Solution**:
1. Check your GitHub repository has all 6 files
2. Try redeploying from Railway dashboard
3. Check Railway logs for specific errors

### Problem: "502 Bad Gateway on Railway URL"
**Solution**:
1. Verify `LEONARDO_AI_API_KEY` environment variable is set
2. Redeploy after adding environment variables
3. Check Railway service logs

### Problem: "CORS errors in browser console"
**Solution**:
1. Verify you're testing on https://mcdtb8oq4bys.space.minimax.io
2. Make sure Railway URL is correct in proxy script
3. Check that Railway service is responding

---

## STEP 9: Success Checklist

✅ GitHub repository created with all files
✅ Railway project deployed successfully
✅ Environment variable `LEONARDO_AI_API_KEY` added
✅ Railway public URL generated and accessible
✅ `/health` endpoint returns success
✅ Proxy script updated with correct Railway URL
✅ Proxy script running in browser console
✅ Art-Infinity website can upload images
✅ Style application working
✅ Transformation controls responding

---

## Need Help?

If you encounter any issues:

1. **Check Railway Logs**:
   - Go to Railway dashboard → Your service → "Deployments" tab
   - Click on latest deployment → "View Logs"

2. **Check Browser Console**:
   - Look for error messages in red
   - Copy any error messages for troubleshooting

3. **Verify URLs**:
   - Make sure Railway URL is correctly copied
   - Test Railway URL + `/health` in browser

---

## What's Next?

Once everything is working:

1. **Save your Railway URL** - you'll need it if you run the proxy script again
2. **Keep your GitHub repository** - Railway automatically redeploys when you push changes
3. **Monitor Railway usage** - Check your Railway dashboard for usage limits

Your Art-Infinity website should now be fully functional with Leonardo AI style transfer capabilities! 🎨✨