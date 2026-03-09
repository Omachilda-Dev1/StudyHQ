# 🔧 Fix "Invalid API Key" Error

## The Problem

You're getting "Invalid API Key" when trying to sign up. This is a Supabase key issue.

## Quick Fix (2 minutes)

### Step 1: Get Your Correct Anon Key

1. Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/settings/api
2. Look for **"Project API keys"** section
3. Find the key labeled **"anon" / "public"**
4. It should start with: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
5. Click the **copy icon** to copy it

### Step 2: Update .env.local

1. Open `.env.local` file
2. Find this line:
   ```
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Replace the value with the key you just copied
4. Save the file

### Step 3: Restart Server

```bash
# Stop the server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

### Step 4: Test Again

1. Go to: http://localhost:3001 (or 3000)
2. Click **"Get Started"**
3. Fill in signup form
4. Should work now! ✅

---

## What Went Wrong?

You gave me a **publishable key** (`sb_publishable_...`) but we need the **anon key** (starts with `eyJ...`).

The anon key is the correct one for client-side authentication.

---

## Still Not Working?

### Check These:

1. **Did you restart the server?**
   - Must restart after changing `.env.local`

2. **Is the key correct?**
   - Should be very long (300+ characters)
   - Should start with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9`

3. **Did you run the database SQL?**
   - Go to: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/sql
   - Run the SQL from `setup-database.sql`

4. **Check browser console (F12)**
   - Look for specific error messages
   - Share them if you need help

---

## Quick Test

After fixing, try this:

1. Open browser console (F12)
2. Go to your app
3. Try to sign up
4. If you see errors, they'll show in console

---

## Your Supabase Dashboard Links

- **API Keys**: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/settings/api
- **SQL Editor**: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/sql
- **Auth Settings**: https://supabase.com/dashboard/project/rfirijxfxpyvmpphdhyr/auth/users

---

## Summary

1. Get anon key from Supabase dashboard
2. Update `.env.local`
3. Restart server
4. Try signup again

Should work! 🚀
