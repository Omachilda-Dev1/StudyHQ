# 🔐 OAuth Setup (Optional)

## ⚠️ Important: Email/Password Works Now!

You don't need OAuth to use StudyHQ. Email/password signup works perfectly.

**Just use the "Sign Up" tab and create an account with:**
- Name: Your Name
- Email: test@example.com
- Password: password123

OAuth is optional and requires extra setup.

---

## If You Want Google/Facebook Login:

### Google OAuth Setup (15 minutes)

#### Step 1: Go to Supabase Dashboard
https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/providers

#### Step 2: Enable Google Provider
1. Click **"Google"** in the providers list
2. Toggle **"Enable Sign in with Google"** to ON

#### Step 3: Get Google Credentials
1. Go to: https://console.cloud.google.com/apis/credentials
2. Create a new project (or select existing)
3. Click **"Create Credentials"** → **"OAuth client ID"**
4. Choose **"Web application"**
5. Add authorized redirect URI:
   ```
   https://rfirijxfxpyvmpphdhyr.supabase.co/auth/v1/callback
   ```
6. Copy the **Client ID** and **Client Secret**

#### Step 4: Add to Supabase
1. Back in Supabase Google provider settings
2. Paste **Client ID**
3. Paste **Client Secret**
4. Click **"Save"**

#### Step 5: Test
1. Go to your app: http://localhost:3001
2. Click **"Sign In"**
3. Click **"Continue with Google"**
4. Should redirect to Google login!

---

### Facebook OAuth Setup (15 minutes)

#### Step 1: Go to Supabase Dashboard
https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/providers

#### Step 2: Enable Facebook Provider
1. Click **"Facebook"** in the providers list
2. Toggle **"Enable Sign in with Facebook"** to ON

#### Step 3: Get Facebook Credentials
1. Go to: https://developers.facebook.com/apps
2. Click **"Create App"**
3. Choose **"Consumer"** → **"Next"**
4. Enter app name: "StudyHQ"
5. Go to **Settings** → **Basic**
6. Copy **App ID** and **App Secret**

#### Step 4: Configure Facebook App
1. In Facebook App Dashboard
2. Go to **Facebook Login** → **Settings**
3. Add OAuth Redirect URI:
   ```
   https://rfirijxfxpyvmpphdhyr.supabase.co/auth/v1/callback
   ```
4. Save changes

#### Step 5: Add to Supabase
1. Back in Supabase Facebook provider settings
2. Paste **App ID** as Client ID
3. Paste **App Secret** as Client Secret
4. Click **"Save"**

#### Step 6: Test
1. Go to your app: http://localhost:3001
2. Click **"Sign In"**
3. Click **"Continue with Facebook"**
4. Should redirect to Facebook login!

---

## ⚡ Quick Start (No OAuth Needed)

**Just use email/password for now:**

1. Go to: http://localhost:3001
2. Click **"Sign In"** → **"Sign Up"** tab
3. Enter:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
4. Click **"Create Account"**
5. You're in! 🎉

OAuth can be added later when you're ready to deploy.

---

## 🐛 OAuth Troubleshooting

**"Invalid redirect URI" error:**
- Make sure you added the exact Supabase callback URL
- Check for typos in the URL
- Wait a few minutes for changes to propagate

**"Invalid client" error:**
- Verify Client ID and Secret are correct
- Make sure you saved changes in Supabase
- Try regenerating credentials

**Still not working:**
- Just use email/password signup
- OAuth is optional and can be added later
- Email signup works perfectly for testing

---

## 📝 Summary

**For Testing (Recommended):**
- ✅ Use email/password signup
- ✅ Works immediately
- ✅ No extra setup needed

**For Production (Later):**
- 🔄 Add Google OAuth (optional)
- 🔄 Add Facebook OAuth (optional)
- 🔄 Takes ~30 minutes total

**Right now, just use email/password and start testing the AI features!** 🚀
