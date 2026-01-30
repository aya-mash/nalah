// ====================
// TYPE DEFINITIONS
// ====================
// Centralized type definitions for the entire application

// PROMOTER TYPES
// ==============

export type PromoterStatus = 'pending' | 'active' | 'inactive';

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'needs_review';

export interface FieldFlag {
  field: string;
  issue: 'missing' | 'unclear' | 'suspicious' | 'incomplete';
  note?: string;
  createdAt: Date;
  createdBy: string;
}

export interface AdminNote {
  note: string;
  createdAt: Date;
  createdBy: string;
  createdByEmail: string;
}

export interface Promoter {
  uid: string;
  email: string;
  fullName: string;
  idNumber: string;
  city: string;
  address: string;
  phone: string;
  altPhone: string;
  facePhotoUrl?: string;
  bodyPhotoUrl?: string;
  status: PromoterStatus;
  reviewStatus: ReviewStatus;
  profileComplete: boolean;
  fieldFlags?: FieldFlag[];
  adminNotes?: AdminNote[];
  createdAt: Date;
  updatedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  approvedAt?: Date;
  approvedBy?: string;
  rejectedAt?: Date;
  rejectedBy?: string;
  rejectionReason?: string;
}

// APPLICATION TYPES
// =================

export interface ApplicationData {
  fullName: string;
  email: string;
  idNumber: string;
  city: string;
  address: string;
  phone: string;
  altPhone: string;
  password: string;
  consentGiven: boolean;
}

// PHOTO UPLOAD TYPES
// ==================

export interface PhotoUploadData {
  facePhoto: File;
  bodyPhoto: File;
}

// API RESPONSE TYPES
// ==================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// FILTER TYPES
// ============

export interface PromoterFilters {
  status?: PromoterStatus;
  reviewStatus?: ReviewStatus;
  searchQuery?: string;
}

// PAGINATION TYPES
// ================

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
