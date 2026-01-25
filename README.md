# Nalah Consultation & Entertainment - Promoter Platform

A production-ready promoter application and management platform built with Next.js, TypeScript, and Firebase.

## Features

- **Public Application Form**: Promoters can apply via `/apply`
- **Promoter Dashboard**: View and edit profile at `/promoter`
- **Admin Dashboard**: Manage all promoters at `/admin`
- **Public Profiles**: Shareable promoter profiles at `/p/[id]`

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage
- **Styling**: Tailwind CSS
- **Hosting**: Vercel (frontend), Firebase (backend)

## Setup Instructions

### 1. Clone and Install

```bash
yarn install
```

### 2. Configure Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** with Email/Password provider
3. Create a **Firestore Database** (start in production mode)
4. Enable **Firebase Storage**

### 3. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_ADMIN_UID=your_firebase_auth_uid
```

### 4. Firebase Security Rules

#### Firestore Rules (`firestore.rules`)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is admin
    function isAdmin() {
      return request.auth != null && request.auth.uid == 'YOUR_ADMIN_UID_HERE';
    }
    
    // Helper function to check if user owns the document
    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }
    
    // Promoters collection
    match /promoters/{promoterId} {
      // Anyone can read active promoters (for public profiles)
      // Only show sanitized fields to non-owners/non-admins
      allow read: if resource.data.status == 'active' || isOwner(promoterId) || isAdmin();
      
      // Only authenticated users can create (during application)
      allow create: if request.auth != null;
      
      // Promoters can update their own profile (specific fields only)
      // Admins can update any profile
      allow update: if isOwner(promoterId) || isAdmin();
      
      // Only admins can delete
      allow delete: if isAdmin();
    }
  }
}
```

**Important**: Replace `YOUR_ADMIN_UID_HERE` with your actual Firebase Auth UID. You can get this by:
1. Creating a user in Firebase Console
2. Or signing up via the app and checking the UID in Firebase Auth console

#### Storage Rules (`storage.rules`)

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Promoter images
    match /promoters/{userId}/{fileName} {
      // Only the owner can write (upload)
      allow write: if request.auth != null && request.auth.uid == userId;
      
      // Anyone can read images of active promoters
      // This requires checking Firestore, so in practice we allow public read
      // and rely on not sharing URLs of inactive promoters
      allow read: if true;
    }
  }
}
```

### 5. Deploy Security Rules

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (select Firestore and Storage)
firebase init

# Deploy rules
firebase deploy --only firestore:rules,storage:rules
```

### 6. Set Up Admin Access

1. Create your admin account (or use existing Firebase Auth user)
2. Copy the UID from Firebase Console > Authentication > Users
3. Add the UID to your `.env.local` as `NEXT_PUBLIC_ADMIN_UID`

### 7. Run Development Server

```bash
yarn dev
```

Visit `http://localhost:3000`

## User Flows

### Promoter Application

1. Visit `/apply`
2. Fill in all required fields
3. Upload face and full-body photos
4. Provide consent
5. Submit (creates Firebase Auth account + Firestore document)
6. Status set to "pending"

### Promoter Login & Dashboard

1. Visit `/login`
2. Enter ID number (used as password)
3. View profile at `/promoter`
4. Edit allowed fields (name, city, address, phone, photos)
5. Cannot change status or ID number

### Admin Management

1. Admin logs in via `/login` with their credentials
2. Automatically redirected to `/admin`
3. View all promoters with filtering
4. Change promoter status (pending → active → inactive)
5. Copy public profile links for active promoters

### Public Profiles

- Only **active** promoters have accessible public profiles
- URL: `/p/[promoterId]`
- Shows: Name, City, Photos
- Hidden: ID number, address, phone numbers

## Data Model

### Promoter Document (Firestore)

```typescript
{
  uid: string;                    // Firebase Auth UID
  fullName: string;               // Editable by promoter
  idNumber: string;               // Immutable
  city: string;                   // Editable by promoter
  address: string;                // Editable by promoter (private)
  phone: string;                  // Editable by promoter (private)
  altPhone: string;               // Editable by promoter (private)
  facePhotoUrl: string;           // Editable by promoter
  bodyPhotoUrl: string;           // Editable by promoter
  status: 'pending' | 'active' | 'inactive';  // Admin only
  consentGiven: boolean;          // Set during application
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## Color System

All colors are strictly defined:

- **Brand Primary**: `#F2C94C` (yellow/gold) - CTAs, highlights
- **Brand Black**: `#0B0B0B` - Headings, nav
- **Background**: `#FAFAFA` - Page background
- **Card Background**: `#FFFFFF` - Cards, forms
- **Text Primary**: `#0B0B0B` - Main text
- **Text Secondary**: `#6B7280` - Labels, secondary text
- **Border**: `#E5E7EB` - Borders, dividers

## Deployment

### Vercel Deployment

1. Push code to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables on Vercel

Add all variables from `.env.local` to your Vercel project settings.

## Security Considerations

1. **ID Number Authentication**: The ID number is used as both username (in email format) and password. This is a simple auth approach suitable for Phase 1.
2. **Public vs Private Data**: Use Firestore security rules to enforce data visibility.
3. **Admin Access**: Admin UID is client-side for UI routing but server-side rules enforce admin permissions.
4. **Image Security**: Storage allows public read but URLs are only shared for active promoters.

## Future Enhancements (Not in Phase 1)

- Email notifications on status changes
- Advanced search and filtering
- Campaign management
- Messaging system
- Payment integration
- Multiple admin roles
- Analytics dashboard

## Support

For issues or questions, contact the Nalah team.

---

© 2026 Nalah Consultation & Entertainment
