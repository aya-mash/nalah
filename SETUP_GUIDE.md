# Nalah Promoter Platform - Quick Setup Guide

## Prerequisites

- Node.js 18+ installed
- Yarn package manager
- Firebase account (free tier is sufficient)
- Git (optional, for version control)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
yarn install
```

This will install all required packages including Firebase, Next.js, and Tailwind CSS.

### 2. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or "Create a project"
3. Enter project name: `nalah-promoters` (or your preferred name)
4. Disable Google Analytics (optional for this project)
5. Click "Create project"

### 3. Enable Firebase Services

#### Enable Authentication

1. In Firebase Console, go to **Build** > **Authentication**
2. Click "Get started"
3. Click on "Email/Password" in the Sign-in method tab
4. Toggle "Enable" and click "Save"

#### Create Firestore Database

1. Go to **Build** > **Firestore Database**
2. Click "Create database"
3. Select "Start in production mode" (we'll add rules later)
4. Choose a location (select closest to your users)
5. Click "Enable"

#### Enable Storage

1. Go to **Build** > **Storage**
2. Click "Get started"
3. Keep "Start in production mode"
4. Use same location as Firestore
5. Click "Done"

### 4. Get Firebase Configuration

1. In Firebase Console, click the gear icon ⚙️ > **Project settings**
2. Scroll down to "Your apps" section
3. Click the **</>** (Web) icon to add a web app
4. Register app name: "Nalah Promoter Platform"
5. Click "Register app"
6. Copy the configuration object that looks like:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### 5. Configure Environment Variables

1. Copy the `.env.local` file (already created in your project root)
2. Fill in the values from your Firebase config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
NEXT_PUBLIC_ADMIN_UID=
```

**Note**: Leave `NEXT_PUBLIC_ADMIN_UID` empty for now. We'll set it up after creating the admin account.

### 6. Deploy Firebase Security Rules

#### Install Firebase CLI

```bash
npm install -g firebase-tools
```

#### Login to Firebase

```bash
firebase login
```

This will open your browser to authenticate.

#### Initialize Firebase in Your Project

```bash
firebase init
```

Select:
- **Firestore** (press Space to select, then Enter)
- **Storage** (press Space to select, then Enter)

Follow the prompts:
- Use an existing project: Select your Firebase project
- Firestore rules file: Press Enter (use default: `firestore.rules`)
- Firestore indexes file: Press Enter (use default: `firestore.indexes.json`)
- Storage rules file: Press Enter (use default: `storage.rules`)

#### Update Firestore Rules

The `firestore.rules` file has been created. Open it and replace `YOUR_ADMIN_UID_HERE` with your admin UID once you have it (step 7).

#### Deploy Rules

```bash
firebase deploy --only firestore:rules,storage:rules
```

### 7. Create Admin Account

You have two options:

#### Option A: Manual Creation in Firebase Console

1. Go to Firebase Console > **Authentication** > **Users**
2. Click "Add user"
3. Enter your admin email and password
4. Click "Add user"
5. Copy the **UID** from the users table
6. Paste it into `.env.local` as `NEXT_PUBLIC_ADMIN_UID`
7. Update `firestore.rules` file - replace `YOUR_ADMIN_UID_HERE` with this UID
8. Redeploy rules: `firebase deploy --only firestore:rules`

#### Option B: Create via Application (Recommended)

1. Start the dev server: `yarn dev`
2. Go to `http://localhost:3000/apply`
3. Fill in the application form with YOUR details
4. Use a memorable ID number (this will be your admin password)
5. After submitting, go to Firebase Console > **Authentication** > **Users**
6. Find your newly created user and copy the **UID**
7. Add this UID to `.env.local` as `NEXT_PUBLIC_ADMIN_UID`
8. Update `firestore.rules` - replace `YOUR_ADMIN_UID_HERE` with this UID
9. Redeploy rules: `firebase deploy --only firestore:rules`
10. Restart dev server: `yarn dev`

Now you can login at `/login` with your ID number!

### 8. Run Development Server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000)

### 9. Test the Application

#### Test Public Application Form
1. Go to `/apply`
2. Fill in all fields
3. Upload two test images
4. Check consent checkbox
5. Submit
6. Check Firebase Console > **Authentication** to see new user
7. Check Firebase Console > **Firestore Database** to see new document

#### Test Promoter Login
1. Go to `/login`
2. Enter the ID number you used in the application
3. You should be redirected to `/promoter` dashboard
4. Try editing your profile
5. Upload new photos

#### Test Admin Dashboard
1. Log out if logged in as promoter
2. Go to `/login`
3. Enter YOUR admin ID number
4. You should be redirected to `/admin`
5. See all promoters
6. Change status of a promoter to "active"
7. Copy public profile link

#### Test Public Profile
1. Click the copied public profile link
2. You should see the promoter's public information
3. Try visiting `/p/[some-random-id]` - should show "Profile Not Found"

## Troubleshooting

### "Firebase: Error (auth/invalid-credential)"
- Check that your ID number matches exactly what you used during application
- Make sure there are no extra spaces

### "Failed to fetch" or "Network request failed"
- Check that Firebase configuration in `.env.local` is correct
- Ensure your Firebase project has Authentication, Firestore, and Storage enabled

### Images not uploading
- Check Storage rules are deployed: `firebase deploy --only storage:rules`
- Ensure Storage bucket URL in `.env.local` ends with `.appspot.com`

### Admin can't access admin dashboard
- Verify `NEXT_PUBLIC_ADMIN_UID` in `.env.local` matches your user UID in Firebase Console
- Update Firestore rules with your admin UID
- Redeploy rules: `firebase deploy --only firestore:rules`
- Restart dev server

### "Permission denied" errors
- Check that Firestore and Storage rules are deployed
- Make sure the UID in rules matches your admin UID
- Verify you're authenticated (check Network tab in browser DevTools)

## Production Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add all environment variables from `.env.local`
5. Deploy

### Important: Update Firebase Authorized Domains

1. Go to Firebase Console > **Authentication** > **Settings** > **Authorized domains**
2. Add your Vercel domain: `your-app.vercel.app`
3. This allows authentication to work on your deployed site

## Next Steps

1. **Customize branding**: The brand colors are already set, but you can adjust text and images
2. **Test thoroughly**: Create multiple test promoters and test all features
3. **Set up real admin account**: Follow step 7 carefully
4. **Deploy to production**: Follow the Vercel deployment steps
5. **Monitor usage**: Check Firebase Console for usage stats

## Support

- Check the main [README.md](README.md) for detailed documentation
- Review Firebase Security Rules in `firestore.rules` and `storage.rules`
- For Firebase issues, check [Firebase Documentation](https://firebase.google.com/docs)

---

**Ready to go!** Start with `yarn dev` and visit `http://localhost:3000`
