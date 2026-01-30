import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where,
  Timestamp
} from 'firebase/firestore';
import { db } from './config';

export type ReviewStatus = 'pending' | 'needs_review' | 'approved' | 'rejected';

export interface FieldFlag {
  field: string;
  issue: 'missing' | 'unclear' | 'suspicious' | 'incomplete';
  note?: string;
  flaggedAt: Timestamp;
}

export interface AdminNote {
  id: string;
  note: string;
  createdBy: string; // Admin UID
  createdAt: Timestamp;
}

export interface Promoter {
  uid: string;
  fullName: string;
  email: string;
  idNumber: string;
  city: string;
  address: string;
  phone: string;
  altPhone: string;
  facePhotoUrl: string;
  bodyPhotoUrl: string;
  galleryPhotos?: string[];
  status: 'pending' | 'active' | 'inactive';
  profileComplete: boolean;
  consentGiven: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  reviewStatus: ReviewStatus;
  reviewedAt?: Timestamp;
  reviewedBy?: string; // Admin UID
  flags?: FieldFlag[]; // Field-level review flags (admin-only)
  adminNotes?: AdminNote[]; // Internal admin notes (admin-only)
  completenessScore?: number; // 0-100, computed, guidance only
}

export type PromoterStatus = 'pending' | 'active' | 'inactive';

const promotersCollection = 'promoters';

export const createPromoter = async (uid: string, data: Omit<Promoter, 'uid' | 'createdAt' | 'updatedAt' | 'reviewStatus'>) => {
  const promoterRef = doc(db, promotersCollection, uid);
  const now = Timestamp.now();
  
  const promoterData: Promoter = {
    uid,
    ...data,
    reviewStatus: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  
  await setDoc(promoterRef, promoterData);
  return promoterData;
};

export const getPromoter = async (uid: string): Promise<Promoter | null> => {
  const promoterRef = doc(db, promotersCollection, uid);
  const promoterSnap = await getDoc(promoterRef);
  
  if (promoterSnap.exists()) {
    return promoterSnap.data() as Promoter;
  }
  
  return null;
};

export const checkIsAdmin = async (uid: string): Promise<boolean> => {
  try {
    const adminRef = doc(db, 'admins', uid);
    const adminSnap = await getDoc(adminRef);
    return adminSnap.exists();
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

export const updatePromoter = async (uid: string, data: Partial<Promoter>) => {
  const promoterRef = doc(db, promotersCollection, uid);
  await updateDoc(promoterRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
};

export const getAllPromoters = async (statusFilter?: PromoterStatus): Promise<Promoter[]> => {
  const promotersRef = collection(db, promotersCollection);
  
  let q;
  if (statusFilter) {
    q = query(promotersRef, where('status', '==', statusFilter));
  } else {
    q = query(promotersRef);
  }
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as Promoter);
};

/**
 * Phase 1.5: Get active promoter only if also approved for review
 * Enforces dual gate: must be both active AND approved
 */
export const getActivePromoter = async (uid: string): Promise<Promoter | null> => {
  const promoter = await getPromoter(uid);
  
  if (promoter && promoter.status === 'active' && promoter.reviewStatus === 'approved') {
    return promoter;
  }
  
  return null;
};

// SECURITY: Hash ID number using SHA-256 for privacy
async function hashIdNumber(idNumber: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(idNumber);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export const getPromoterByIdNumber = async (idNumber: string): Promise<{email: string; uid: string} | null> => {
  // SECURITY: Hash the ID number before querying
  // promoterAuth collection stores hashed IDs, not plain text
  const idHash = await hashIdNumber(idNumber);
  
  const authRef = collection(db, 'promoterAuth');
  const authQuery = query(authRef, where('idNumberHash', '==', idHash));
  const authSnapshot = await getDocs(authQuery);
  
  if (authSnapshot.empty) {
    return null;
  }
  
  const authData = authSnapshot.docs[0].data();
  
  // Return only email and uid for login - no need to fetch full profile
  // (full profile requires authentication which user doesn't have yet during login)
  return {
    email: authData.email,
    uid: authData.uid
  };
};

/**
 * Phase 1.5: Compute profile completeness score (0-100)
 * Used for admin guidance, not enforcement
 * 
 * Future: This is where Phase 2 AI-assisted validation could plug in
 */
export const computeCompletenessScore = (promoter: Promoter): number => {
  let score = 0;
  const weights = {
    fullName: 10,
    email: 10,
    idNumber: 10,
    city: 10,
    address: 10,
    phone: 10,
    altPhone: 5,
    facePhotoUrl: 15,
    bodyPhotoUrl: 15,
    consentGiven: 5,
    profileComplete: 10,
  };

  if (promoter.fullName?.trim()) score += weights.fullName;
  if (promoter.email?.trim()) score += weights.email;
  if (promoter.idNumber?.trim()) score += weights.idNumber;
  if (promoter.city?.trim()) score += weights.city;
  if (promoter.address?.trim()) score += weights.address;
  if (promoter.phone?.trim()) score += weights.phone;
  if (promoter.altPhone?.trim()) score += weights.altPhone;
  if (promoter.facePhotoUrl?.trim()) score += weights.facePhotoUrl;
  if (promoter.bodyPhotoUrl?.trim()) score += weights.bodyPhotoUrl;
  if (promoter.consentGiven) score += weights.consentGiven;
  if (promoter.profileComplete) score += weights.profileComplete;

  // Ensure score never exceeds 100
  return Math.min(100, Math.round(score));
};

/**
 * Phase 1.5: Get only approved and active promoters for public view
 * This enforces the review layer on public visibility
 */
export const getApprovedPromoters = async (): Promise<Promoter[]> => {
  const promotersRef = collection(db, promotersCollection);
  const q = query(
    promotersRef,
    where('status', '==', 'active'),
    where('reviewStatus', '==', 'approved')
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as Promoter);
};

export const updatePromoterStatus = async (uid: string, status: PromoterStatus) => {
  await updatePromoter(uid, { status });
};
