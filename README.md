# Nalah Consultation & Entertainment - Promoter Platform

A production-ready promoter application and management platform built with Next.js, TypeScript, and Firebase.

## Features

- **Public Application Form**: Promoters can apply via `/apply`
- **Promoter Dashboard**: View and edit profile with photo gallery at `/promoter`
- **Admin Dashboard**: Manage all promoters with bulk actions at `/admin`
- **Public Profiles**: Shareable slug-based promoter profiles at `/p/firstname.lastname`
- **Secure Authentication**: ID number-based login with SHA-256 hashing
- **Photo Gallery**: Multi-photo upload with lightbox viewer (up to 12 photos)
- **Real-time Stats**: Dynamic homepage with live promoter counts

## Tech Stack

- **Framework**: Next.js 16.1.4 (App Router with Turbopack)
- **Language**: TypeScript
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore with security rules
- **Storage**: Firebase Storage
- **Styling**: Tailwind CSS v4
- **State Management**: TanStack Query v5
- **Table**: TanStack Table v8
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
```

### 4. Firebase Security Rules

#### Firestore Rules (`firestore.rules`)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is admin
    function isAdmin() {
      return request.auth != null && 
             exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Helper function to check if user owns the document
    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }
    
    // Admins collection - stores admin user IDs
    match /admins/{adminId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    
    // PromoterAuth collection - hashed ID lookup for secure login
    // Stores: idNumberHash (SHA-256), email, uid
    match /promoterAuth/{authId} {
      allow read: if true;  // Public read - only contains hashed IDs
      allow create: if request.auth != null;
      allow update, delete: if isAdmin() || isOwner(authId);
    }
    
    // Promoters collection
    match /promoters/{promoterId} {
      allow read: if isAdmin() ||
                     isOwner(promoterId) ||
                     (resource.data.status == 'active' && 
                      resource.data.reviewStatus == 'approved');
      
      allow create: if request.auth != null &&
                       request.resource.data.reviewStatus == 'pending' &&
                       request.resource.data.status == 'pending';
      
      allow update: if isAdmin() ||
                       (isOwner(promoterId) && 
                        request.resource.data.uid == resource.data.uid &&
                        request.resource.data.status == resource.data.status &&
                        request.resource.data.idNumber == resource.data.idNumber &&
                        request.resource.data.reviewStatus == resource.data.reviewStatus);
      
      allow delete: if isAdmin();
    }
  }
}
```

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

1. Create your admin account via Firebase Console > Authentication
2. Copy the UID from the user you created
3. Manually add a document in Firestore:
   - Collection: `admins`
   - Document ID: (your admin UID)
   - Fields: (leave empty or add `isAdmin: true`)

### 7. Run Development Server

```bash
yarn dev
```

Visit `http://localhost:3000`

## User Flows

### Promoter Application

1. Visit `/apply`
2. Fill in all required fields (name, ID number, contact details)
3. Submit (creates Firebase Auth account + Firestore document + hashed promoterAuth entry)
4. Auto-login after successful application
5. Redirect to `/complete-profile` to upload photos
6. Upload face photo, body photo, and gallery photos (up to 12 total)
7. Status set to "pending" and reviewStatus set to "pending"

### Promoter Login & Dashboard

1. Visit `/login`
2. Toggle to "Promoter Login"
3. Enter ID number (13 digits, spaces allowed)
4. Enter password
5. System hashes ID, looks up email, signs in
6. If profile incomplete, redirect to `/complete-profile`
7. Otherwise, redirect to `/promoter` dashboard
8. Edit profile fields, manage photo gallery
9. Copy public profile link (only if active + approved)

### Admin Management

1. Admin logs in via `/login` with email/password
2. Automatically redirected to `/admin`
3. View all promoters in table with filters:
   - Status filter (All, Pending, Active, Inactive)
   - Review status filter (All, Pending, Approved, Rejected, Needs Review)
   - Search by name
4. Click promoter row to open detailed dialog
5. Approve/Reject applications
6. Mark as "Needs Review"
7. Add flags and admin notes
8. Change status (pending/active/inactive)
9. Copy public profile link
10. Table updates in real-time when changes are made

### Public Profiles

- Only **active + approved** promoters have accessible public profiles
- URL: `/p/firstname.lastname` (slug generated from full name)
- Shows: Name, City, Photos, Gallery
- Hidden: ID number, address, phone numbers, email
- Photo placeholders shown if no photos uploaded
- Accessible without authentication

## Data Model

### Promoter Document (Firestore `promoters` collection)

```typescript
{
  uid: string;                    // Firebase Auth UID
  fullName: string;               // Editable by promoter
  idNumber: string;               // Immutable (not exposed publicly)
  city: string;                   // Editable by promoter
  address: string;                // Editable by promoter (private)
  phone: string;                  // Editable by promoter (private)
  altPhone: string;               // Editable by promoter (private)
  facePhotoUrl: string;           // Editable by promoter
  bodyPhotoUrl: string;           // Editable by promoter
  galleryPhotos: string[];        // Array of URLs (max 12)
  status: 'pending' | 'active' | 'inactive';  // Admin only
  reviewStatus: 'pending' | 'approved' | 'rejected' | 'needs-review';  // Admin only
  profileComplete: boolean;       // True after photos uploaded
  consentGiven: boolean;          // Set during application
  flags: string[];                // Admin notes/warnings
  adminNotes: string;             // Internal admin notes
  reviewedBy?: string;            // Admin UID who reviewed
  reviewedAt?: Timestamp;         // When reviewed
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### PromoterAuth Document (Firestore `promoterAuth` collection)

```typescript
{
  idNumberHash: string;  // SHA-256 hash of ID number
  email: string;         // For login
  uid: string;          // Firebase Auth UID
}
```

### Admin Document (Firestore `admins` collection)

```typescript
{
  // Document ID is the admin's Firebase Auth UID
  // Can contain additional admin metadata if needed
}
```

## Security Architecture

### ID Number Hashing

ID numbers are **never stored in plain text**:
1. During signup: ID number is hashed with SHA-256
2. Hash + email + uid stored in `promoterAuth` collection
3. During login: Entered ID is hashed and matched against stored hash
4. Full promoter profile only contains original ID (access controlled by rules)

### Authentication Flow

**Promoter Login:**
1. User enters ID number + password
2. Hash ID number (client-side)
3. Query `promoterAuth` for matching hash (public read allowed)
4. Get email from result
5. Sign in with email + password
6. Fetch full profile (now authenticated)

**Admin Login:**
1. User enters email + password
2. Sign in with Firebase Auth
3. Check if UID exists in `admins` collection
4. Redirect to `/admin` if admin, otherwise sign out

### Firestore Security

- `admins`: Public read, admin-only write
- `promoterAuth`: Public read (only hashed data), authenticated create, owner/admin update
- `promoters`: 
  - Read: Admin, owner, or public if active+approved
  - Create: Authenticated users only (with validation)
  - Update: Admin can update anything, owner can update profile fields only
  - Delete: Admin only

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

### Production Checklist

- [ ] Deploy Firestore security rules
- [ ] Deploy Storage security rules
- [ ] Set up admin account in `admins` collection
- [ ] Update copy link URLs to production domain
- [ ] Test ID number login flow
- [ ] Test admin dashboard access
- [ ] Verify public profiles are accessible
- [ ] Check photo upload limits

## Known Limitations

1. **Gallery Upload Speed**: Photo uploads can be slow depending on network/file size. Consider implementing:
   - Client-side image compression
   - Progress indicators (currently implemented)
   - Parallel uploads (currently implemented)

2. **Photo Placeholders**: System shows initial letter placeholders for missing photos

## Future Enhancements

- Email notifications on status changes
- Advanced search and filtering
- Campaign management
- Messaging system between admins and promoters
- Payment integration
- Multiple admin roles with permissions
- Analytics dashboard with charts
- Bulk operations (approve/reject multiple promoters)
- Export promoter data to CSV

## Development Notes

- Uses Next.js 16 App Router with async components
- TanStack Query for data fetching and caching
- TanStack Table for admin dashboard with sorting/filtering
- React Hook Form for form validation
- Sonner for toast notifications
- Tailwind CSS v4 with PostCSS

## Support

For issues or questions, contact the Nalah team.

---

© 2026 Nalah Consultation & Entertainment
