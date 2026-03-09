# StudyHQ Deployment Checklist

Use this checklist to deploy StudyHQ to production.

## Pre-Deployment

### ✅ Development Setup
- [ ] All dependencies installed (`npm install`)
- [ ] Environment variables configured (`.env.local`)
- [ ] Database schema deployed to Supabase
- [ ] Local development server running (`npm run dev`)
- [ ] Test question generation working
- [ ] Test session creation and submission working

### ✅ Code Quality
- [ ] TypeScript compilation successful (`npm run type-check`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] All API routes tested
- [ ] Error handling implemented
- [ ] Loading states added to UI

### ✅ Database
- [ ] Supabase project created
- [ ] Schema deployed (`lib/supabase/schema.sql`)
- [ ] RLS policies enabled
- [ ] Indexes created
- [ ] Backup strategy planned

### ✅ API Keys
- [ ] Supabase URL and keys obtained
- [ ] Anthropic API key obtained
- [ ] API keys tested in development
- [ ] Production keys ready (separate from dev)

## Deployment to Vercel

### ✅ Vercel Setup
- [ ] Vercel account created
- [ ] GitHub repository connected
- [ ] Project imported to Vercel
- [ ] Build settings configured (Next.js detected automatically)

### ✅ Environment Variables
Add these in Vercel Project Settings > Environment Variables:

**Supabase**
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`

**Anthropic**
- [ ] `ANTHROPIC_API_KEY`

**App Configuration**
- [ ] `NEXT_PUBLIC_APP_URL` (your production URL)
- [ ] `NEXT_PUBLIC_APP_NAME` (StudyHQ)
- [ ] `ENABLE_AI_VALIDATION` (false for cost savings)

### ✅ Domain Setup
- [ ] Custom domain purchased (studyhq.ng)
- [ ] Domain added to Vercel
- [ ] DNS configured
- [ ] SSL certificate active
- [ ] www redirect configured

### ✅ Deploy
- [ ] Push code to GitHub
- [ ] Vercel auto-deploys
- [ ] Check deployment logs
- [ ] Visit production URL
- [ ] Test signup flow
- [ ] Test question generation

## Post-Deployment

### ✅ Testing
- [ ] User signup works
- [ ] Profile setup works
- [ ] Question generation works
- [ ] Test sessions work
- [ ] Score calculation correct
- [ ] Mobile responsive
- [ ] Dark mode works

### ✅ Monitoring
- [ ] Vercel Analytics enabled
- [ ] Sentry error tracking (optional)
- [ ] PostHog analytics (optional)
- [ ] Supabase logs monitored
- [ ] Anthropic usage tracked

### ✅ Performance
- [ ] Lighthouse score >90
- [ ] Page load time <3s
- [ ] Question generation <8s
- [ ] Images optimized
- [ ] Caching working

### ✅ Security
- [ ] HTTPS enabled
- [ ] Environment variables secure
- [ ] RLS policies active
- [ ] API rate limiting (optional)
- [ ] CORS configured

## Phase 2: Additional Features

### ✅ Email Integration (Resend)
- [ ] Resend account created
- [ ] Domain verified
- [ ] Email templates created
- [ ] Score delivery emails working
- [ ] Weekly reports working

### ✅ Payment Integration (Paystack)
- [ ] Paystack account created
- [ ] Test keys obtained
- [ ] Payment flow implemented
- [ ] Subscription management working
- [ ] Webhooks configured
- [ ] Live keys added for production

### ✅ Group Study Rooms
- [ ] Socket.io server deployed
- [ ] Real-time connection working
- [ ] Room creation working
- [ ] Live leaderboard working
- [ ] Results sharing working

### ✅ Parent Portal
- [ ] Parent signup flow
- [ ] Child linking working
- [ ] Progress dashboard
- [ ] Email reports
- [ ] Access controls

## Maintenance

### ✅ Regular Tasks
- [ ] Monitor error logs weekly
- [ ] Check API usage and costs
- [ ] Review user feedback
- [ ] Update dependencies monthly
- [ ] Backup database weekly
- [ ] Test critical flows monthly

### ✅ Scaling Preparation
- [ ] Redis caching (when >1000 users)
- [ ] CDN for assets (Cloudflare)
- [ ] Database optimization
- [ ] API rate limiting
- [ ] Load testing

## Emergency Contacts

**Supabase Support:** support@supabase.io  
**Anthropic Support:** support@anthropic.com  
**Vercel Support:** support@vercel.com  
**Paystack Support:** support@paystack.com  

## Rollback Plan

If deployment fails:
1. Check Vercel deployment logs
2. Verify environment variables
3. Test API endpoints manually
4. Rollback to previous deployment in Vercel
5. Fix issues in development
6. Redeploy

## Success Criteria

Deployment is successful when:
- ✅ Users can sign up and log in
- ✅ Questions generate within 8 seconds
- ✅ Tests can be completed and submitted
- ✅ Scores are calculated correctly
- ✅ No critical errors in logs
- ✅ Mobile experience is smooth
- ✅ Page load time <3 seconds

---

**Last Updated:** March 2, 2026  
**Version:** 1.0.0  
**Status:** Ready for Deployment
