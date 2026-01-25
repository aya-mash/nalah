# Quick Reference Guide - Nalah Promoter Platform

## URLs & Routes

### Public Routes (No Authentication Required)
- **Homepage**: `/` - Landing page with company info
- **Application Form**: `/apply` - New promoters apply here
- **Login**: `/login` - Promoters and admin login
- **Public Profile**: `/p/[promoterId]` - Shareable promoter profile (only active promoters)

### Protected Routes (Authentication Required)
- **Promoter Dashboard**: `/promoter` - Promoters view/edit their profile
- **Admin Dashboard**: `/admin` - Admin manages all promoters

## User Credentials

### Promoter Login
- **Username**: Their ID number (same as used during application)
- **Password**: Their ID number (auto-generated during application)
- Example: If ID number is `9012345678901`, both username and password are `9012345678901`

### Admin Login
- **Username**: Admin's ID number (set during account creation)
- **Password**: Admin's ID number
- Admin is identified by their Firebase Auth UID in `.env.local`

## Promoter Statuses

| Status | Description | Public Profile | Dashboard Access |
|--------|-------------|----------------|------------------|
| **Pending** | Newly applied, awaiting admin approval | ❌ Not visible | ✅ Can login & edit |
| **Active** | Approved by admin, profile is live | ✅ Visible at `/p/[id]` | ✅ Can login & edit |
| **Inactive** | Deactivated by admin | ❌ Not visible | ✅ Can login & edit |

## Data Visibility Rules

### Public Profile (`/p/[id]`) - Only Active Promoters
**Visible:**
- ✅ Full Name
- ✅ City / Town
- ✅ Face Photo
- ✅ Full-Body Photo

**Hidden:**
- ❌ ID Number
- ❌ Home Address
- ❌ Phone Number
- ❌ Alternative Phone Number
- ❌ Status

### Promoter Dashboard (`/promoter`)
**Can View:**
- ✅ All their own data including private fields
- ✅ Current status (pending/active/inactive)

**Can Edit:**
- ✅ Full Name
- ✅ City / Town
- ✅ Home Address
- ✅ Phone Number
- ✅ Alternative Phone Number
- ✅ Face Photo
- ✅ Full-Body Photo

**Cannot Edit:**
- ❌ ID Number (immutable)
- ❌ Status (admin only)

### Admin Dashboard (`/admin`)
**Can View:**
- ✅ All promoters (all fields)
- ✅ Filter by status
- ✅ Search by name, city, or ID

**Can Edit:**
- ✅ Change any promoter's status
- ✅ View full private information
- ✅ Copy public profile links

## Application Process Flow

```
1. Promoter fills form at /apply
   ├── Enters all personal information
   ├── Uploads face photo
   ├── Uploads full-body photo
   └── Checks consent checkbox
   
2. System creates account
   ├── Creates Firebase Auth user
   │   └── Email: [idnumber]@promoter.nalah.local
   │   └── Password: [idnumber]
   ├── Uploads photos to Firebase Storage
   ├── Creates Firestore document
   └── Sets status to "pending"
   
3. Promoter receives confirmation
   └── Can now login at /login
   
4. Admin reviews application
   ├── Logs into /admin
   ├── Views pending promoters
   ├── Clicks on promoter to view details
   └── Changes status to "active" or "inactive"
   
5. If approved (status = active)
   ├── Public profile becomes visible at /p/[id]
   └── Admin can share profile link with clients
```

## Firebase Collections Structure

### `promoters` Collection

```typescript
Document ID: [Firebase Auth UID]
{
  uid: string,                        // Same as document ID
  fullName: string,                   // "John Doe"
  idNumber: string,                   // "9012345678901"
  city: string,                       // "Johannesburg"
  address: string,                    // "123 Main St, Suburb"
  phone: string,                      // "+27123456789"
  altPhone: string,                   // "+27987654321"
  facePhotoUrl: string,              // "https://firebasestorage..."
  bodyPhotoUrl: string,              // "https://firebasestorage..."
  status: "pending"|"active"|"inactive",
  consentGiven: boolean,              // true
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Firebase Storage Structure

```
/promoters
  /[userId]
    /[userId]_face.[ext]      // Face photo
    /[userId]_body.[ext]      // Full-body photo
```

## Common Admin Tasks

### Approve a Pending Promoter
1. Login to `/admin`
2. Filter by "Pending" status
3. Click on the promoter card
4. Click "Active" button in the status section
5. Click "Copy Public Profile Link"
6. Share link with clients

### Deactivate a Promoter
1. Login to `/admin`
2. Find the promoter (search or filter)
3. Click on their card
4. Click "Inactive" button
5. Their public profile will no longer be accessible

### Reactivate a Promoter
1. Login to `/admin`
2. Filter by "Inactive" status
3. Click on the promoter
4. Click "Active" button
5. Their public profile is now visible again

### Find a Specific Promoter
1. Login to `/admin`
2. Use the search bar to search by:
   - Full name
   - City
   - ID number
3. Or use status filter dropdown

## Sharing Promoter Profiles with Clients

**Method 1: Copy Link from Admin Dashboard**
1. Go to `/admin`
2. Click on active promoter
3. Click "Copy Public Profile Link" button
4. Paste and share via email, WhatsApp, etc.

**Method 2: Manually Construct Link**
```
Format: https://your-domain.com/p/[promoter-uid]
Example: https://nalah-promoters.vercel.app/p/abc123xyz789
```

**Important**: Only share links for **active** promoters. Inactive or pending profiles will show "Profile Not Found".

## Environment Variables Quick Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web API Key | `AIzaSyC...` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain | `project.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID | `nalah-promoters` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Storage Bucket | `project.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Messaging Sender ID | `123456789` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase App ID | `1:123:web:abc` |
| `NEXT_PUBLIC_ADMIN_UID` | Admin User UID | `xyz789abc123...` |

## Brand Colors

| Color Name | Hex Code | Usage |
|------------|----------|-------|
| Brand Primary | `#F2C94C` | CTA buttons, highlights, active indicators |
| Brand Black | `#0B0B0B` | Headers, navigation, footer |
| Background | `#FAFAFA` | Page background |
| Card Background | `#FFFFFF` | Cards, forms, modals |
| Text Primary | `#0B0B0B` | Main body text |
| Text Secondary | `#6B7280` | Labels, hints, secondary info |
| Border | `#E5E7EB` | Borders, dividers |

## Keyboard Shortcuts & Tips

- **Tab**: Navigate through form fields
- **Ctrl/Cmd + K**: Focus search bar (admin dashboard)
- **Escape**: Close modals or cancel edit mode

## Troubleshooting Common Issues

### "Permission denied" when reading Firestore
**Solution**: Deploy Firestore rules with correct admin UID
```bash
firebase deploy --only firestore:rules
```

### Images not loading
**Solution**: Check Storage rules are deployed
```bash
firebase deploy --only storage:rules
```

### Can't login as admin
**Solution**: 
1. Verify `NEXT_PUBLIC_ADMIN_UID` in `.env.local`
2. Check it matches your UID in Firebase Console > Authentication
3. Update `firestore.rules` with your UID
4. Restart dev server

### Public profile shows "Profile Not Found"
**Causes**:
- Promoter status is not "active"
- Wrong promoter ID in URL
- Firestore read rules not deployed

### Application submission fails
**Check**:
1. All form fields are filled
2. Both photos are uploaded
3. Consent checkbox is checked
4. Firebase Auth is enabled (Email/Password)
5. Check browser console for errors

## Performance Tips

1. **Image Optimization**: Firebase Storage automatically serves optimized images
2. **Caching**: Next.js automatically caches static pages
3. **Database Queries**: Admin dashboard fetches all promoters once and filters client-side
4. **Authentication**: Firebase Auth tokens are cached locally

## Security Best Practices

1. ✅ Never commit `.env.local` to Git (already in `.gitignore`)
2. ✅ Keep Firebase Admin UID private
3. ✅ Only share public profile links (not admin dashboard)
4. ✅ Regularly review active promoters
5. ✅ Update Firebase security rules if requirements change

## Support & Resources

- **Firebase Console**: [console.firebase.google.com](https://console.firebase.google.com)
- **Vercel Dashboard**: [vercel.com/dashboard](https://vercel.com/dashboard)
- **Project Repository**: Check your Git remote
- **Firebase Docs**: [firebase.google.com/docs](https://firebase.google.com/docs)
- **Next.js Docs**: [nextjs.org/docs](https://nextjs.org/docs)

---

**Last Updated**: January 2026  
**Version**: 1.0.0 (Phase 1)
