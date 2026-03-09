# 🚀 Push to GitHub - Step by Step

## Step 1: Create GitHub Repository (2 minutes)

1. Go to: https://github.com/new

2. Fill in:
   - **Repository name**: `studyhq`
   - **Description**: `AI-powered exam preparation platform for Nigerian students`
   - **Visibility**: Choose **Private** (recommended) or Public
   - **DO NOT** check "Initialize with README" (we already have one)
   - **DO NOT** add .gitignore or license (we have them)

3. Click **"Create repository"**

---

## Step 2: Copy Your Repository URL

After creating, GitHub will show a page with commands. You'll see a URL like:

```
https://github.com/YOUR_USERNAME/studyhq.git
```

Copy this URL!

---

## Step 3: Connect Local to GitHub

Run these commands in your terminal (replace YOUR_USERNAME with your actual GitHub username):

```bash
git remote add origin https://github.com/YOUR_USERNAME/studyhq.git
```

---

## Step 4: Rename Branch to Main

```bash
git branch -M main
```

---

## Step 5: Push to GitHub

```bash
git push -u origin main
```

You'll be asked for GitHub credentials:
- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (not your password!)

### How to Get Personal Access Token:

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Name: `StudyHQ Deploy`
4. Expiration: 90 days (or No expiration)
5. Check: `repo` (full control of private repositories)
6. Click **"Generate token"**
7. **COPY THE TOKEN** (you won't see it again!)
8. Use this token as your password when pushing

---

## Alternative: Use GitHub Desktop

If you prefer a GUI:

1. Download: https://desktop.github.com/
2. Install and sign in
3. Click **"Add"** → **"Add existing repository"**
4. Select your `StudyHQ` folder
5. Click **"Publish repository"**
6. Choose Private/Public
7. Click **"Publish"**

Done! ✅

---

## Step 6: Verify Push

1. Go to: https://github.com/YOUR_USERNAME/studyhq
2. You should see all your files!
3. Check the commit message: "Initial commit: StudyHQ..."

---

## 🎉 Success!

Your code is now on GitHub! Next step: Deploy to Vercel

---

## Quick Commands Summary:

```bash
# 1. Add remote
git remote add origin https://github.com/YOUR_USERNAME/studyhq.git

# 2. Rename branch
git branch -M main

# 3. Push
git push -u origin main
```

---

## Troubleshooting:

**"remote origin already exists":**
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/studyhq.git
```

**"Authentication failed":**
- Use Personal Access Token, not password
- Get token from: https://github.com/settings/tokens

**"Permission denied":**
- Make sure you're the owner of the repository
- Check your GitHub username is correct

---

**After pushing, tell me and I'll help you deploy to Vercel!** 🚀
