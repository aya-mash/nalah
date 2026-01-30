import { Timestamp } from 'firebase/firestore';
import { updatePromoter as updatePromoterDb, updatePromoterStatus as updatePromoterStatusDb } from '@/lib/firebase/firestore';
import type { Promoter, PromoterStatus, FieldFlag, AdminNote } from '@/lib/firebase/firestore';

export async function updatePromoter(uid: string, data: Partial<Promoter>) {
  try {
    await updatePromoterDb(uid, data);
    return { success: true };
  } catch (error) {
    console.error('Update promoter error:', error);
    return { success: false, error: 'Failed to update profile' };
  }
}

export async function updatePromoterStatus(uid: string, status: PromoterStatus) {
  try {
    await updatePromoterStatusDb(uid, status);
    return { success: true };
  } catch (error) {
    console.error('Update status error:', error);
    return { success: false, error: 'Failed to update status' };
  }
}

export async function approvePromoter(uid: string, adminUid: string) {
  try {
    await updatePromoterDb(uid, {
      reviewStatus: 'approved',
      reviewedAt: Timestamp.now(),
      reviewedBy: adminUid,
    });
    
    return { success: true };
  } catch (error) {
    console.error('Approve promoter error:', error);
    return { success: false, error: 'Failed to approve promoter' };
  }
}

export async function markNeedsReview(uid: string, adminUid: string) {
  try {
    await updatePromoterDb(uid, {
      reviewStatus: 'needs_review',
      reviewedAt: Timestamp.now(),
      reviewedBy: adminUid,
    });
    
    return { success: true };
  } catch (error) {
    console.error('Mark needs review error:', error);
    return { success: false, error: 'Failed to update review status' };
  }
}

export async function rejectPromoter(uid: string, adminUid: string) {
  try {
    await updatePromoterDb(uid, {
      reviewStatus: 'rejected',
      reviewedAt: Timestamp.now(),
      reviewedBy: adminUid,
      status: 'inactive',
    });
    
    return { success: true };
  } catch (error) {
    console.error('Reject promoter error:', error);
    return { success: false, error: 'Failed to reject promoter' };
  }
}

export async function addFieldFlag(
  uid: string,
  field: string,
  issue: 'missing' | 'unclear' | 'suspicious' | 'incomplete',
  note?: string
) {
  try {
    const { getPromoter } = await import('@/lib/firebase/firestore');
    const promoter = await getPromoter(uid);
    
    if (!promoter) {
      return { success: false, error: 'Promoter not found' };
    }
    
    const newFlag: FieldFlag = {
      field,
      issue,
      note,
      flaggedAt: Timestamp.now(),
    };
    
    const updatedFlags = [...(promoter.flags || []), newFlag];
    
    await updatePromoterDb(uid, {
      flags: updatedFlags,
    });
    
    return { success: true };
  } catch (error) {
    console.error('Add field flag error:', error);
    return { success: false, error: 'Failed to add flag' };
  }
}

export async function removeFieldFlag(uid: string, flagIndex: number) {
  try {
    const { getPromoter } = await import('@/lib/firebase/firestore');
    const promoter = await getPromoter(uid);
    
    if (!promoter) {
      return { success: false, error: 'Promoter not found' };
    }
    
    const updatedFlags = (promoter.flags || []).filter((_, index) => index !== flagIndex);
    
    await updatePromoterDb(uid, {
      flags: updatedFlags,
    });
    
    return { success: true };
  } catch (error) {
    console.error('Remove field flag error:', error);
    return { success: false, error: 'Failed to remove flag' };
  }
}

export async function addAdminNote(uid: string, note: string, adminUid: string) {
  try {
    const { getPromoter } = await import('@/lib/firebase/firestore');
    const promoter = await getPromoter(uid);
    
    if (!promoter) {
      return { success: false, error: 'Promoter not found' };
    }
    
    const newNote: AdminNote = {
      id: `note_${Date.now()}`,
      note,
      createdBy: adminUid,
      createdAt: Timestamp.now(),
    };
    
    const updatedNotes = [...(promoter.adminNotes || []), newNote];
    
    await updatePromoterDb(uid, {
      adminNotes: updatedNotes,
    });
    
    return { success: true };
  } catch (error) {
    console.error('Add admin note error:', error);
    return { success: false, error: 'Failed to add note' };
  }
}
