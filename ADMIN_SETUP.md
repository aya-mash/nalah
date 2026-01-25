# Admin Account Setup Guide

## Problem
You're getting "INVALID_LOGIN_CREDENTIALS" because the admin UID in `.env.local` is just an identifier, not login credentials.

## Solution: Create Your Admin Account

### Step 1: Choose Your Admin ID Number
Pick an ID number you'll remember (e.g., `ADMIN001` or your real ID number)

### Step 2: Create Admin Account via Application Form

**Option A: Use the Application Form (Easiest)**
1. Go to `http://localhost:3000/apply`
2. Fill out the application with:
   - Your details
   - **ID Number:** Your chosen admin ID (e.g., `ADMIN001`)
   - Upload placeholder images (any valid JPG/PNG under 5MB)
3. Submit the application
4. This creates a Firebase Auth user with UID

**Option B: Create Directly in Firebase Console**
1. Go to Firebase Console → Authentication
2. Add user manually:
   - **Email:** `{YOUR_ID_NUMBER}@promoter.nalah.local` (e.g., `ADMIN001@promoter.nalah.local`)
   - **Password:** `{YOUR_ID_NUMBER}` (e.g., `ADMIN001`)
3. Copy the generated UID

### Step 3: Set Your UID as Admin

1. After creating the account, log in once at `/login` with your ID number
2. Open browser DevTools → Console
3. Run this to get your UID:
   ```javascript
   firebase.auth().currentUser.uid
   ```
   OR check Firebase Console → Authentication → Users → find your user → copy UID

4. Update `.env.local`:
   ```env
   NEXT_PUBLIC_ADMIN_UID=YOUR_ACTUAL_UID_HERE
   ```

5. Restart your dev server:
   ```powershell
   yarn dev
   ```

### Step 4: Log In as Admin

1. Go to `http://localhost:3000/login`
2. Enter your **ID number** (e.g., `ADMIN001`)
3. Click "Sign In"
4. You should be redirected to `/admin` (admin dashboard)

## Quick Test Script

If you want to quickly create an admin account programmatically, create this script:

**scripts/create-admin.mjs**
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "[REDACTED_API_KEY]",
  authDomain: "nalah-8156d.firebaseapp.com",
  projectId: "nalah-8156d",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const adminId = 'ADMIN001'; // Change this
const email = `${adminId}@promoter.nalah.local`;
const password = adminId;

createUserWithEmailAndPassword(auth, email, password)
  .then((userCredential) => {
    console.log('✅ Admin user created!');
    console.log('UID:', userCredential.user.uid);
    console.log('\nUpdate .env.local with:');
    console.log(`NEXT_PUBLIC_ADMIN_UID=${userCredential.user.uid}`);
    console.log('\nLogin credentials:');
    console.log(`ID Number: ${adminId}`);
  })
  .catch((error) => {
    console.error('❌ Error:', error.message);
  });
```

Run with: `node scripts/create-admin.mjs`

## Current UID in .env.local

Your current `.env.local` has:
```
NEXT_PUBLIC_ADMIN_UID=[REDACTED_UID]
```

This UID doesn't match any Firebase Auth user yet. You need to either:
- Create a user that will have this UID (impossible - UIDs are auto-generated)
- Create a new user and update the UID in `.env.local` to match

## Verification

After setup, verify it works:

1. **Log in** with your admin ID number
2. **Check redirect:** Should go to `/admin` (not `/promoter`)
3. **Check nav:** Should show "Admin Dashboard" 
4. **Check access:** Can see all promoters, change statuses

## Troubleshooting

**Still getting INVALID_LOGIN_CREDENTIALS?**
- Verify the Firebase Auth user exists (check Firebase Console)
- Make sure you're using the ID number, not the UID
- The ID number is the password too (they're the same)

**Redirected to /promoter instead of /admin?**
- The UID in `.env.local` doesn't match your logged-in user
- Check your actual UID and update `.env.local`
- Restart dev server after changing `.env.local`

**Application form not working?**
- Make sure Firebase Storage rules are deployed
- Check browser console for specific errors
- Verify image files are under 5MB
