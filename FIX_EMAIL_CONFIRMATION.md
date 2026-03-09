# 🔧 Fix "Email Not Confirmed" Error

## The Problem

After signing up, you get "Email not confirmed" error when trying to login.

## Quick Fix (2 minutes)

### Option 1: Disable Email Confirmation (Recommended for Testing)

1. Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/providers
2. Scroll down to **"Email"** section
3. Find **"Confirm email"** toggle
4. Turn it **OFF** (disable)
5. Click **"Save"**
6. Try signing up again!

### Option 2: Confirm Email Manually

1. Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/users
2. Find your email in the list
3. Click on your user
4. Click **"Confirm email"** button
5. Now you can login!

### Option 3: Check Your Email

Supabase sends a confirmation email. Check:
- Inbox
- Spam folder
- Promotions tab (Gmail)

Click the confirmation link in the email.

---

## For Production (Later)

When you deploy for real users:

1. **Keep email confirmation ON** (security)
2. **Setup custom email templates**:
   - Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/templates
   - Customize the confirmation email
   - Add your branding
3. **Setup custom domain** for emails
4. **Test the flow** thoroughly

---

## Recommended Settings for Development

**Auth Settings** (https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/settings/auth):

- ✅ Enable email signup
- ❌ Disable email confirmation (for testing)
- ✅ Enable Google OAuth (after setup)
- ✅ Enable Facebook OAuth (after setup)
- ⏱️ Session timeout: 7 days
- 🔒 JWT expiry: 3600 seconds

---

**Quick Fix**: Just disable email confirmation in Supabase dashboard and you're good to go! ✅
