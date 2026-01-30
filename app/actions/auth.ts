'use server';

import { revalidatePath } from 'next/cache';
import { createUser } from '@/lib/firebase/auth';
import { createPromoter, updatePromoter } from '@/lib/firebase/firestore';
import { createHash } from 'crypto';

interface SubmitApplicationData {
  fullName: string;
  email: string;
  idNumber: string;
  city: string;
  address: string;
  phone: string;
  altPhone?: string;
  password: string;
  confirmPassword?: string;
  consentGiven?: boolean;
}

/**
 * Server action for submitting new promoter application
 */
export async function submitApplication(data: SubmitApplicationData) {
  'use server';
  
  try {
    // 1. Create Firebase Auth user
    const userCredential = await createUser(data.email, data.password);
    const uid = userCredential.user.uid;

    const normalizedIdNumber = data.idNumber.replace(/\s/g, '');

    // 2. Create promoter document (without images)
    await createPromoter(uid, {
      fullName: data.fullName,
      email: data.email,
      idNumber: normalizedIdNumber,
      city: data.city,
      address: data.address,
      phone: data.phone,
      altPhone: data.altPhone || '',
      facePhotoUrl: '', // Will be added in complete-profile
      bodyPhotoUrl: '', // Will be added in complete-profile
      status: 'pending',
      profileComplete: false,
      consentGiven: true,
    });

    // 3. SECURITY: Create promoterAuth entry with HASHED ID for secure login
    // ID numbers are hashed (SHA-256) so they can't be reverse-engineered from the database
    const { setDoc, doc } = await import('firebase/firestore');
    const { db } = await import('@/lib/firebase/config');
    
    // Hash the ID number using SHA-256 (Node.js crypto)
    const idHash = createHash('sha256').update(normalizedIdNumber).digest('hex');
    
    await setDoc(doc(db, 'promoterAuth', uid), {
      idNumberHash: idHash,  // Store hash, not plain ID
      email: data.email,
      uid: uid,
    });

    revalidatePath('/admin'); // Refresh admin list
    return { success: true, uid };
  } catch (error) {
    console.error('Application error:', error);
    return { success: false, error: 'Failed to submit application' };
  }
}

/**
 * Server action for completing profile with images
 */
export async function completeProfile(uid: string, facePhotoUrl: string, bodyPhotoUrl: string) {
  'use server';
  
  try {
    await updatePromoter(uid, {
      facePhotoUrl,
      bodyPhotoUrl,
      profileComplete: true,
    });

    revalidatePath('/promoter');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Complete profile error:', error);
    return { success: false, error: 'Failed to complete profile' };
  }
}
