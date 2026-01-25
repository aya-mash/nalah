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

export interface Promoter {
  uid: string;
  fullName: string;
  idNumber: string;
  city: string;
  address: string;
  phone: string;
  altPhone: string;
  facePhotoUrl: string;
  bodyPhotoUrl: string;
  status: 'pending' | 'active' | 'inactive';
  consentGiven: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type PromoterStatus = 'pending' | 'active' | 'inactive';

const promotersCollection = 'promoters';

export const createPromoter = async (uid: string, data: Omit<Promoter, 'uid' | 'createdAt' | 'updatedAt'>) => {
  const promoterRef = doc(db, promotersCollection, uid);
  const now = Timestamp.now();
  
  const promoterData: Promoter = {
    uid,
    ...data,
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

export const getActivePromoter = async (uid: string): Promise<Promoter | null> => {
  const promoter = await getPromoter(uid);
  
  if (promoter && promoter.status === 'active') {
    return promoter;
  }
  
  return null;
};

export const updatePromoterStatus = async (uid: string, status: PromoterStatus) => {
  await updatePromoter(uid, { status });
};
