# 🔐 GitHub Authentication

## The push command is waiting for your credentials!

When you run `git push -u origin main`, Git will ask for:

### 1. Username
Enter: `Omachilda-Dev1`

### 2. Password
**IMPORTANT**: Don't use your GitHub password! Use a Personal Access Token instead.

---

## How to Get Personal Access Token (2 minutes):

1. Go to: https://github.com/settings/tokens

2. Click **"Generate new token"** → **"Generate new token (classic)"**

3. Fill in:
   - **Note**: `StudyHQ Deploy`
   - **Expiration**: 90 days (or No expiration)
   - **Select scopes**: Check `repo` (full control of private repositories)

4. Scroll down and click **"Generate token"**

5. **COPY THE TOKEN** (starts with `ghp_...`)
   - You won't see it again!
   - Save it somewhere safe

6. Go back to your terminal

7. When asked for password, **paste the token**

---

## Alternative: Use GitHub CLI

If you have GitHub CLI installed:

```bash
gh auth login
```

Follow the prompts to authenticate.

---

## Alternative: Use GitHub Desktop

1. Download: https://desktop.github.com/
2. Install and sign in
3. File → Add Local Repository
4. Select your StudyHQ folder
5. Click "Publish repository"

---

## After Authentication:

The push will complete and you'll see:

```
Enumerating objects: 134, done.
Counting objects: 100% (134/134), done.
Delta compression using up to 8 threads
Compressing objects: 100% (120/120), done.
Writing objects: 100% (134/134), 1.2 MiB | 500 KiB/s, done.
Total 134 (delta 20), reused 0 (delta 0)
To https://github.com/Omachilda-Dev1/StudyHQ.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

✅ Success! Your code is on GitHub!

---

## Verify:

Go to: https://github.com/Omachilda-Dev1/StudyHQ

You should see all your files! 🎉

---

**Get your Personal Access Token now and paste it when Git asks for password!**
