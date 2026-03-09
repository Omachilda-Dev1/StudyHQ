# 🔐 Complete OAuth Setup Guide

## Google OAuth Setup (10 minutes)

### Step 1: Create Google OAuth Credentials

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click **"Create Project"** (if you don't have one)
   - Name: StudyHQ
   - Click **"Create"**
3. Wait for project to be created
4. Make sure your project is selected (top left)

### Step 2: Configure OAuth Consent Screen

1. In left sidebar, click **"OAuth consent screen"**
2. Choose **"External"** (for testing with anyone)
3. Click **"Create"**
4. Fill in required fields:
   - App name: **StudyHQ**
   - User support email: **your-email@gmail.com**
   - Developer contact: **your-email@gmail.com**
5. Click **"Save and Continue"**
6. Skip "Scopes" (click **"Save and Continue"**)
7. Add test users (your email + friends' emails)
8. Click **"Save and Continue"**
9. Click **"Back to Dashboard"**

### Step 3: Create OAuth Client ID

1. In left sidebar, click **"Credentials"**
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. Choose **"Web application"**
4. Name: **StudyHQ Web**
5. Under **"Authorized redirect URIs"**, click **"Add URI"**
6. Add this EXACT URL:
   ```
   https://rfirijxfxpyvmpphdhyr.supabase.co/auth/v1/callback
   ```
7. Click **"Create"**
8. Copy the **Client ID** (starts with numbers)
9. Copy the **Client Secret**
10. Click **"OK"**

### Step 4: Add to Supabase

1. Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/providers
2. Find **"Google"** in the list
3. Toggle **"Enable Sign in with Google"** to ON
4. Paste your **Client ID**
5. Paste your **Client Secret**
6. Click **"Save"**

### Step 5: Test It!

1. Go to your app: http://localhost:3001
2. Click **"Sign In"**
3. Click **"Continue with Google"**
4. Should redirect to Google login! ✅

---

## Facebook OAuth Setup (10 minutes)

### Step 1: Create Facebook App

1. Go to: https://developers.facebook.com/apps
2. Click **"Create App"**
3. Choose **"Consumer"** → Click **"Next"**
4. Fill in:
   - App name: **StudyHQ**
   - App contact email: **your-email@gmail.com**
5. Click **"Create App"**
6. Complete security check

### Step 2: Add Facebook Login

1. In your app dashboard, find **"Add Products"**
2. Find **"Facebook Login"** → Click **"Set Up"**
3. Choose **"Web"**
4. Enter site URL: `http://localhost:3001`
5. Click **"Save"** → **"Continue"**
6. Skip the quickstart (click **"Settings"** in left sidebar under Facebook Login)

### Step 3: Configure Facebook Login Settings

1. Go to **"Facebook Login"** → **"Settings"** (left sidebar)
2. Under **"Valid OAuth Redirect URIs"**, add:
   ```
   https://rfirijxfxpyvmpphdhyr.supabase.co/auth/v1/callback
   ```
3. Click **"Save Changes"**

### Step 4: Get App Credentials

1. In left sidebar, click **"Settings"** → **"Basic"**
2. Copy your **App ID**
3. Click **"Show"** next to **App Secret**
4. Copy your **App Secret**

### Step 5: Make App Public (Important!)

1. At top of page, toggle from **"In development"** to **"Live"**
2. Choose a category: **"Education"**
3. Add privacy policy URL (can use: https://studyhq.ng/privacy)
4. Click **"Switch Mode"**

### Step 6: Add to Supabase

1. Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/providers
2. Find **"Facebook"** in the list
3. Toggle **"Enable Sign in with Facebook"** to ON
4. Paste your **App ID** as Client ID
5. Paste your **App Secret** as Client Secret
6. Click **"Save"**

### Step 7: Test It!

1. Go to your app: http://localhost:3001
2. Click **"Sign In"**
3. Click **"Continue with Facebook"**
4. Should redirect to Facebook login! ✅

---

## Troubleshooting

### Google OAuth Issues

**"Redirect URI mismatch" error:**
- Make sure you added the EXACT Supabase callback URL
- Check for typos
- Wait 5 minutes for changes to propagate

**"Access blocked" error:**
- Add your email as a test user in OAuth consent screen
- Make sure app is in "Testing" mode

**"Invalid client" error:**
- Verify Client ID and Secret are correct
- Make sure you copied them completely
- Try regenerating credentials

### Facebook OAuth Issues

**"URL Blocked" error:**
- Make sure you added the Supabase callback URL
- Check it's in "Valid OAuth Redirect URIs"
- App must be in "Live" mode

**"App Not Setup" error:**
- Complete Facebook Login setup
- Add redirect URI
- Make app public/live

**"Invalid OAuth access token" error:**
- Verify App ID and Secret are correct
- Make sure app is in Live mode
- Try regenerating App Secret

---

## Testing Checklist

After setup, test these:

### Google OAuth:
- [ ] Click "Continue with Google"
- [ ] Redirects to Google login
- [ ] Can select Google account
- [ ] Redirects back to app
- [ ] User is logged in
- [ ] Profile data is saved

### Facebook OAuth:
- [ ] Click "Continue with Facebook"
- [ ] Redirects to Facebook login
- [ ] Can login with Facebook
- [ ] Redirects back to app
- [ ] User is logged in
- [ ] Profile data is saved

### Email/Password:
- [ ] Can sign up with email
- [ ] Can login with email
- [ ] No "email not confirmed" error

---

## Production Deployment

When deploying to Vercel:

### Update Google OAuth:
1. Add production URL to authorized redirect URIs:
   ```
   https://studyhq.vercel.app
   ```
2. Update OAuth consent screen with production URL

### Update Facebook OAuth:
1. Add production URL to Valid OAuth Redirect URIs
2. Update App Domains with your domain
3. Verify app is in Live mode

### Update Supabase:
1. Site URL: `https://studyhq.vercel.app`
2. Redirect URLs: Add production URL

---

## Quick Reference

### Your Supabase Callback URL:
```
https://rfirijxfxpyvmpphdhyr.supabase.co/auth/v1/callback
```

### Important Links:
- **Supabase Auth**: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/providers
- **Google Console**: https://console.cloud.google.com/apis/credentials
- **Facebook Apps**: https://developers.facebook.com/apps

---

## Summary

1. **Google**: Create OAuth client → Add callback URL → Copy credentials → Add to Supabase
2. **Facebook**: Create app → Setup Facebook Login → Add callback URL → Make app live → Add to Supabase
3. **Test**: Try both OAuth flows
4. **Deploy**: Update URLs for production

**Time needed**: ~20 minutes total

Both OAuth providers will work perfectly after this setup! 🎉
