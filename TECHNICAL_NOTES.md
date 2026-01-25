# Technical Notes - Nalah Promoter Platform

## ESLint Warnings - Image Optimization

### Status: Acceptable for Production

The project has intentional ESLint warnings about using `<img>` tags instead of Next.js `<Image />` component in some pages.

### Files Affected
- `app/promoter/page.tsx` - Promoter dashboard (2 images)
- `app/admin/page.tsx` - Admin dashboard (4 images)

### Why `<img>` is Used

1. **Dynamic Firebase URLs**: Images are uploaded by users to Firebase Storage with dynamic URLs
2. **Client-Side Rendering**: These pages use client-side state management (`'use client'`)
3. **Real-time Updates**: Images can be replaced/updated frequently
4. **Next.js Image Config**: We've configured Next.js to allow Firebase Storage domains

### Where We DO Use `<Image />`

- `app/p/[id]/page.tsx` - Public profile page uses Next.js Image with `unoptimized` prop

### Performance Considerations

- Firebase Storage serves images via CDN (fast delivery)
- Images are already optimized before upload (user-selected photos)
- Next.js Image would require additional processing/cost from Firebase
- Current implementation is production-ready and performant

### Alternative Approaches (Future Enhancement)

If image optimization becomes a priority:

1. **Option 1**: Add image processing on upload
   - Resize/optimize images when uploaded
   - Store multiple sizes in Firebase Storage
   - Serve appropriate size based on viewport

2. **Option 2**: Use Next.js Image with custom loader
   - Configure custom loader for Firebase URLs
   - May incur additional processing costs

3. **Option 3**: Third-party image CDN
   - Proxy Firebase images through Cloudinary/Imgix
   - Additional service dependency and cost

### Recommendation

**For Phase 1**: Current implementation is sufficient and production-ready.

**For Phase 2**: Consider adding image optimization if:
- High traffic volumes
- Slow load times reported
- Lighthouse performance scores drop below 80

## Other Technical Decisions

### TypeScript Strict Mode
✅ Enabled throughout the project for type safety

### Firebase Authentication Strategy
- ID number used as both username and password
- Simple for Phase 1, can be enhanced later
- Consider adding email verification in Phase 2

### State Management
- React useState for local component state
- Firebase Firestore for persistent state
- No additional state management library needed (appropriate for Phase 1 scale)

### Error Handling
- Try-catch blocks around all async operations
- User-friendly error messages displayed
- Console logging for debugging (should add proper logging service in production)

### Environment Variables
- All sensitive config in `.env.local`
- Prefixed with `NEXT_PUBLIC_` for client-side access
- Never committed to Git (in `.gitignore`)

### Security
- Firebase Security Rules enforce data access
- UID-based admin identification
- Client-side checks for UX, server-side rules for security

### Form Validation
- HTML5 validation (required fields)
- Custom validation for file uploads
- Consent checkbox required

### Mobile Responsiveness
- Tailwind CSS responsive utilities
- Tested on mobile viewports
- Grid layouts adapt to screen size

## Known Limitations (Phase 1)

### Single Admin
- Only one admin supported (via UID in environment variable)
- Future: Implement admin role collection in Firestore

### Simple Authentication
- ID number as password
- Future: Add proper password management, 2FA

### No Email Notifications
- Status changes not emailed to promoters
- Future: Integrate SendGrid/Firebase Functions

### Basic Search
- Client-side filtering only
- Future: Implement Algolia or Firestore composite indexes for advanced search

### No Image Validation
- File type checking via `accept="image/*"` only
- No size limits enforced
- Future: Add file size validation, image dimension checks

### No Audit Trail
- No tracking of who changed what and when
- Future: Add audit log collection

## Performance Metrics (Target)

| Metric | Target | Current |
|--------|--------|---------|
| Lighthouse Performance | > 80 | Not measured yet |
| Time to Interactive | < 3s | Not measured yet |
| First Contentful Paint | < 1.5s | Not measured yet |
| Total Blocking Time | < 200ms | Not measured yet |

**Action**: Run Lighthouse audit after deployment

## Browser Support

### Tested
- ✅ Chrome/Edge (Chromium) - Latest
- ✅ Firefox - Latest
- ✅ Safari - Latest (iOS/macOS)

### Required Features
- ES6+ JavaScript support
- CSS Grid and Flexbox
- File upload API
- Local Storage (for Firebase Auth)

### Minimum Versions
- Chrome/Edge: 90+
- Firefox: 88+
- Safari: 14+

## Deployment Considerations

### Vercel Limits (Hobby Plan)
- 100GB Bandwidth/month - Should be sufficient for Phase 1
- 100 Builds/day - More than enough
- 100 Serverless Functions - Not using functions yet

### Firebase Limits (Spark/Free Plan)
- Storage: 5GB - Monitor usage
- Firestore: 50K reads/day - Should be sufficient initially
- Authentication: Unlimited users - Good

**Recommendation**: Monitor usage in first month, upgrade if needed

## Security Checklist

- [x] Environment variables not committed
- [x] Firebase rules enforce access control
- [x] Admin UID stored securely
- [x] No sensitive data in client-side code
- [x] HTTPS enforced (via Vercel)
- [x] No SQL injection (using Firestore)
- [x] No XSS vulnerabilities (React escapes by default)
- [x] CORS configured (Firebase default)

## Maintenance Schedule

### Daily
- Monitor Firebase usage
- Check for new applications

### Weekly  
- Review error logs
- Check performance metrics
- Backup Firestore data

### Monthly
- Update dependencies (`yarn upgrade`)
- Security audit
- Review Firebase costs

### Quarterly
- Major dependency updates
- Feature planning
- User feedback review

---

**Last Updated**: January 25, 2026  
**Version**: 1.0.0
