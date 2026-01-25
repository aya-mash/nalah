# Deployment Checklist - Nalah Promoter Platform

## Pre-Deployment Checklist

### ✅ Local Development
- [x] All dependencies installed (`yarn install`)
- [ ] Firebase project created
- [ ] Environment variables configured in `.env.local`
- [ ] Firebase services enabled (Auth, Firestore, Storage)
- [ ] Security rules deployed
- [ ] Admin account created and UID configured
- [ ] Tested all features locally:
  - [ ] Application form submission
  - [ ] Promoter login and dashboard
  - [ ] Promoter profile editing
  - [ ] Admin login and dashboard
  - [ ] Status changes
  - [ ] Public profile viewing
  - [ ] Image uploads

### ✅ Firebase Configuration

#### Authentication
- [ ] Email/Password authentication enabled in Firebase Console
- [ ] Test user created successfully

#### Firestore Database
- [ ] Database created
- [ ] `firestore.rules` deployed
- [ ] Admin UID added to rules (replace `YOUR_ADMIN_UID_HERE`)
- [ ] Test document created

#### Storage
- [ ] Storage bucket created
- [ ] `storage.rules` deployed
- [ ] Test image uploaded

#### Security Rules Deployment
```bash
firebase deploy --only firestore:rules,storage:rules
```

### ✅ Environment Variables

Verify all variables are set in `.env.local`:

```env
✓ NEXT_PUBLIC_FIREBASE_API_KEY
✓ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
✓ NEXT_PUBLIC_FIREBASE_PROJECT_ID
✓ NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
✓ NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
✓ NEXT_PUBLIC_FIREBASE_APP_ID
✓ NEXT_PUBLIC_ADMIN_UID
```

## Vercel Deployment Steps

### 1. Prepare Repository
```bash
git init
git add .
git commit -m "Initial commit: Nalah Promoter Platform"
git remote add origin [your-repo-url]
git push -u origin main
```

### 2. Create Vercel Project
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your Git repository
4. Configure project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./`
   - **Build Command**: `yarn build`
   - **Output Directory**: `.next`

### 3. Add Environment Variables in Vercel

In Vercel project settings → Environment Variables, add:

| Variable Name | Value | Environment |
|---------------|-------|-------------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | [Your key] | Production, Preview, Development |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | [Your domain] | Production, Preview, Development |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | [Your project ID] | Production, Preview, Development |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | [Your bucket] | Production, Preview, Development |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | [Your sender ID] | Production, Preview, Development |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | [Your app ID] | Production, Preview, Development |
| `NEXT_PUBLIC_ADMIN_UID` | [Your admin UID] | Production, Preview, Development |

### 4. Deploy
1. Click "Deploy"
2. Wait for build to complete (2-3 minutes)
3. Vercel will provide your deployment URL: `https://your-project.vercel.app`

### 5. Update Firebase Authorized Domains
1. Go to Firebase Console
2. Navigate to **Authentication** → **Settings** → **Authorized domains**
3. Click "Add domain"
4. Add your Vercel domain: `your-project.vercel.app`
5. Click "Add"

**Important**: Authentication will not work until you add the domain!

## Post-Deployment Verification

### Test Production Deployment

#### 1. Homepage
- [ ] Visit `https://your-project.vercel.app`
- [ ] Verify branding (Nalah logo colors)
- [ ] Click "Apply Now" button
- [ ] Click "Login" button
- [ ] Check footer copyright

#### 2. Application Form
- [ ] Navigate to `/apply`
- [ ] Fill in test application
- [ ] Upload test images
- [ ] Submit form
- [ ] Verify success message
- [ ] Check Firebase Console for new user

#### 3. Promoter Dashboard
- [ ] Login with test promoter ID
- [ ] Verify redirect to `/promoter`
- [ ] Check profile data displays correctly
- [ ] Test profile editing
- [ ] Upload new photo
- [ ] Save changes
- [ ] Verify changes persisted

#### 4. Admin Dashboard
- [ ] Logout if logged in
- [ ] Login with admin ID
- [ ] Verify redirect to `/admin`
- [ ] Check promoters list loads
- [ ] Test search functionality
- [ ] Test status filtering
- [ ] Select a promoter
- [ ] Change status to "Active"
- [ ] Copy public profile link

#### 5. Public Profile
- [ ] Open copied public profile link
- [ ] Verify profile displays correctly
- [ ] Check images load
- [ ] Verify private data is NOT visible
- [ ] Test with inactive promoter (should show "Profile Not Found")

### Performance Checks

Run these tools on your deployed site:

1. **Lighthouse** (Chrome DevTools)
   - [ ] Performance score > 80
   - [ ] Accessibility score > 90
   - [ ] Best Practices score > 90
   - [ ] SEO score > 90

2. **PageSpeed Insights**
   - [ ] Visit [pagespeed.web.dev](https://pagespeed.web.dev)
   - [ ] Test your Vercel URL
   - [ ] Review suggestions

### Security Checks

- [ ] Try accessing `/admin` without admin credentials (should redirect)
- [ ] Try accessing `/promoter` without authentication (should redirect)
- [ ] Try accessing inactive promoter public profile (should show 404)
- [ ] Verify Firebase rules prevent unauthorized writes
- [ ] Check that private fields don't appear in public profiles

## Domain Configuration (Optional)

### Using Custom Domain

1. **Purchase Domain** (e.g., promoters.nalah.co.za)

2. **Add to Vercel**
   - Go to Vercel Project Settings → Domains
   - Add your custom domain
   - Follow DNS configuration instructions

3. **Update Firebase**
   - Add custom domain to Firebase Authorized Domains
   - Authentication → Settings → Authorized domains
   - Add: `promoters.nalah.co.za`

4. **SSL Certificate**
   - Vercel automatically provisions SSL
   - Wait 1-2 minutes for certificate
   - Test HTTPS: `https://promoters.nalah.co.za`

## Monitoring & Maintenance

### Vercel Dashboard
- [ ] Set up deployment notifications
- [ ] Review build logs for errors
- [ ] Monitor function invocations

### Firebase Console
- [ ] Monitor Authentication users
- [ ] Check Firestore usage
- [ ] Review Storage usage
- [ ] Set up budget alerts (optional)

### Regular Maintenance Tasks

**Weekly:**
- [ ] Check Firebase quotas
- [ ] Review new promoter applications
- [ ] Monitor error logs

**Monthly:**
- [ ] Backup Firestore data
- [ ] Review and clean up inactive accounts
- [ ] Update dependencies: `yarn upgrade`

## Troubleshooting Deployment Issues

### Build Fails on Vercel

**Error**: `Module not found: Can't resolve 'firebase'`
```bash
# Locally, run:
yarn install
yarn build

# If successful, commit and push
git add package.json yarn.lock
git commit -m "Update dependencies"
git push
```

**Error**: `Type error in page.tsx`
```bash
# Run locally to see full error:
yarn build

# Fix TypeScript errors
# Commit and push
```

### Authentication Not Working on Production

**Cause**: Domain not authorized in Firebase

**Solution**:
1. Go to Firebase Console
2. Authentication → Settings → Authorized domains
3. Add your Vercel domain
4. Wait 1-2 minutes for changes to propagate

### Images Not Loading

**Cause**: Storage rules or CORS

**Solution**:
1. Verify storage rules are deployed
2. Check Firebase Storage CORS configuration
3. Ensure image URLs are publicly accessible

### Environment Variables Not Working

**Cause**: Not set in Vercel or wrong environment

**Solution**:
1. Go to Vercel Project Settings → Environment Variables
2. Verify all variables are set
3. Ensure they're enabled for Production
4. Redeploy after adding variables

## Rollback Procedure

If deployment has critical issues:

1. **Vercel Dashboard**
   - Go to Deployments
   - Find last working deployment
   - Click "Promote to Production"

2. **Or via CLI**
```bash
vercel rollback
```

## Success Criteria

Deployment is successful when:

- [x] Application builds without errors
- [x] All pages load correctly
- [x] Authentication works on production domain
- [x] Images upload and display
- [x] Admin dashboard accessible
- [x] Promoter dashboard accessible
- [x] Public profiles work for active promoters
- [x] Firebase security rules enforced
- [x] No console errors in browser
- [x] Lighthouse scores meet targets
- [x] Mobile responsive on all pages

## Emergency Contacts

- **Vercel Support**: [vercel.com/support](https://vercel.com/support)
- **Firebase Support**: [firebase.google.com/support](https://firebase.google.com/support)
- **Project Repository**: [Your Git URL]

## Deployment Complete! 🚀

Once all checkboxes are ticked, your Nalah Promoter Platform is live and ready for production use.

**Next Steps:**
1. Share admin login with authorized personnel
2. Begin accepting promoter applications
3. Monitor initial usage and performance
4. Gather feedback for future enhancements

---

**Deployment Date**: _______________  
**Deployed By**: _______________  
**Production URL**: _______________  
**Admin Email**: _______________
