# 🚀 Deployment Guide

Complete guide for deploying AnimeStream to Vercel with GitHub Actions CI/CD.

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- Lovable project with Cloud enabled

## Step 1: Connect to GitHub

1. In Lovable editor, click **GitHub** button (top right)
2. Click **Connect to GitHub**
3. Authorize the Lovable GitHub App
4. Select your GitHub account/organization
5. Click **Create Repository** to create a new repo with your code

## Step 2: Set Up Vercel

### 2.1 Import Project

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New... → Project**
3. Click **Import** next to your GitHub repository
4. Vercel will auto-detect the Vite framework

### 2.2 Configure Build Settings

Vercel should auto-detect these settings:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 2.3 Add Environment Variables

In Vercel Project Settings → Environment Variables, add:

```
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-anon-key>
```

To get these values:
1. In Lovable, open your project
2. Click **Cloud** tab (in the right sidebar)
3. Go to **Settings** → **API**
4. Copy the **Project URL** (this is your `VITE_SUPABASE_URL`)
5. Copy the **anon/public key** (this is your `VITE_SUPABASE_PUBLISHABLE_KEY`)

### 2.4 Deploy

Click **Deploy** and wait for the build to complete.

## Step 3: Set Up GitHub Actions CI/CD

### 3.1 Get Vercel Tokens

1. Go to Vercel Account Settings → **Tokens**
2. Click **Create Token**
3. Name it "GitHub Actions"
4. Copy the token (you won't see it again!)

### 3.2 Get Project IDs

In your Vercel project:
1. Go to **Settings** → **General**
2. Copy **Project ID**
3. Copy **Team ID** (or **User ID** if personal account)

### 3.3 Add GitHub Secrets

In your GitHub repository:
1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Add these secrets:

| Secret Name | Value | Where to Find |
|------------|-------|---------------|
| `VERCEL_TOKEN` | Your Vercel token | Vercel Account Settings → Tokens |
| `VERCEL_ORG_ID` | Your team/user ID | Vercel Project Settings → General |
| `VERCEL_PROJECT_ID` | Your project ID | Vercel Project Settings → General |
| `VITE_SUPABASE_URL` | Your Supabase URL | Lovable Cloud → Settings → API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Your anon key | Lovable Cloud → Settings → API |

### 3.4 Verify GitHub Actions

The `.github/workflows/deploy.yml` file is already in your repository. It will:
- Run on every push to `main` branch
- Build your project
- Deploy to Vercel production
- Run on pull requests (creates preview deployments)

To test:
1. Make a small change to your code
2. Commit and push to `main`
3. Go to GitHub → **Actions** tab
4. Watch your deployment progress

## Step 4: Configure Custom Domain (Optional)

### In Vercel:

1. Go to Project Settings → **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `animestream.com`)
4. Follow Vercel's DNS configuration instructions

### In Your Domain Provider:

Add these DNS records:
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

Wait 24-48 hours for DNS propagation.

## Step 5: Verify Deployment

### Check These URLs:

1. **Production**: `https://your-project.vercel.app`
2. **Custom Domain** (if set up): `https://your-domain.com`

### Test Authentication:

1. Go to `/signup` and create an account
2. Check that email confirmation is auto-enabled
3. Login and verify profile loads correctly
4. Test watchlist and favorites functionality

### Test Admin Access:

To create a super admin:
1. Sign up with any email
2. Go to Lovable → **Cloud** tab → **Database** → **user_roles** table
3. Click **Insert Row**
4. Add:
   - `user_id`: Your user UUID (from profiles table)
   - `role`: super_admin
5. Refresh your app and login
6. You should now see Admin Panel in menu

## Troubleshooting

### Build Fails

**Error: "VITE_SUPABASE_URL is not defined"**
- Solution: Add environment variables in Vercel

**Error: "Failed to load config"**
- Solution: Clear Vercel cache and redeploy

### Authentication Issues

**Error: "Invalid login credentials"**
- Solution: Check Supabase URL and keys are correct

**Error: "Email not confirmed"**
- Solution: Enable auto-confirm in Lovable Cloud → Auth Settings

### Database Errors

**Error: "relation does not exist"**
- Solution: Run migrations in Lovable Cloud → Database → Migrations

**Error: "Row Level Security policy violation"**
- Solution: Check RLS policies in database

### 404 Errors on Refresh

If refreshing a page gives 404:
- Vercel should automatically use the `vercel.json` config
- If not, add this to `vercel.json`:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## Performance Optimization

### Enable Vercel Analytics

1. Go to Vercel Project → **Analytics**
2. Click **Enable**
3. Add to your code:
```typescript
import { Analytics } from '@vercel/analytics/react';

<Analytics />
```

### Enable Vercel Speed Insights

1. Go to Vercel Project → **Speed Insights**
2. Click **Enable**
3. Add to your code:
```typescript
import { SpeedInsights } from '@vercel/speed-insights/react';

<SpeedInsights />
```

## Monitoring

### View Logs

In Vercel:
1. Go to **Deployments**
2. Click on a deployment
3. View **Build Logs** and **Function Logs**

### View Analytics

In Lovable:
1. Go to **Cloud** tab
2. Click **Analytics**
3. View database, auth, and function logs

## Rollback

If a deployment breaks production:

1. Go to Vercel → **Deployments**
2. Find the last working deployment
3. Click **⋯** → **Promote to Production**

## Continuous Deployment

Every push to `main` automatically:
1. Runs type checking
2. Builds the project
3. Deploys to Vercel production
4. Invalidates CDN cache

Pull requests create preview deployments with unique URLs.

## Cost Estimate

**Vercel Free Tier includes:**
- Unlimited deployments
- 100 GB bandwidth/month
- Automatic SSL
- Global CDN

**Lovable Cloud Free Tier includes:**
- 500 MB database storage
- 1 GB file storage
- 1 GB bandwidth/month
- 500K Edge Function invocations/month

For production apps with more traffic, upgrade to:
- Vercel Pro ($20/month)
- Lovable Cloud Pro (usage-based)

## Support

- **Vercel Issues**: [vercel.com/support](https://vercel.com/support)
- **Lovable Issues**: [docs.lovable.dev](https://docs.lovable.dev)
- **GitHub Issues**: Open an issue in your repository

---

🎉 **Congratulations!** Your app is now deployed with automatic CI/CD!
