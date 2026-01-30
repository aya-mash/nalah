/**
 * Validation Schemas - Zod schemas for all forms
 * Type-safe runtime validation that works on client and server
 */

import { z } from 'zod';
import { validateSAID } from './utils/saIdValidation';

// ====================
// PROMOTER APPLICATION SCHEMA
// ====================

export const promoterApplicationSchema = z.object({
  // Personal Information
  fullName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
  
  idNumber: z
    .string()
    .min(13, 'ID number must be 13 digits')
    .max(13, 'ID number must be 13 digits')
    .regex(/^\d{13}$/, 'ID number must be exactly 13 digits')
    .refine((id) => validateSAID(id).valid, {
      message: 'Invalid SA ID number',
    }),
  
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase(),
  
  phone: z
    .string()
    .regex(/^0\d{9}$/, 'Phone number must be 10 digits starting with 0'),
  
  altPhone: z
    .string()
    .regex(/^0\d{9}$/, 'Alt phone must be 10 digits starting with 0')
    .optional()
    .or(z.literal('')),
  
  // Location
  city: z
    .string()
    .min(2, 'City is required')
    .max(50, 'City name is too long'),
  
  address: z
    .string()
    .min(10, 'Please provide a complete address')
    .max(200, 'Address is too long'),
  
  // Photos (URLs after upload)
  facePhotoUrl: z
    .string()
    .url('Invalid photo URL')
    .min(1, 'Face photo is required'),
  
  bodyPhotoUrl: z
    .string()
    .url('Invalid photo URL')
    .min(1, 'Body photo is required'),
  
  idPhotoUrl: z
    .string()
    .url('Invalid photo URL')
    .min(1, 'ID photo is required'),
});

export type PromoterApplicationData = z.infer<typeof promoterApplicationSchema>;

// ====================
// APPLICATION SUBMIT SCHEMA (with passwords and consent)
// ====================

export const applicationSubmitSchema = z
  .object({
    fullName: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be less than 100 characters')
      .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
    
    idNumber: z
      .string()
      .min(13, 'ID number must be 13 digits')
      .max(13, 'ID number must be 13 digits')
      .regex(/^\d{13}$/, 'ID number must be exactly 13 digits')
      .refine((id) => validateSAID(id).valid, {
        message: 'Invalid SA ID number',
      }),
    
    email: z
      .string()
      .email('Please enter a valid email address')
      .toLowerCase(),
    
    phone: z
      .string()
      .regex(/^0\d{9}$/, 'Phone number must be 10 digits starting with 0'),
    
    altPhone: z
      .string()
      .regex(/^0\d{9}$/, 'Alt phone must be 10 digits starting with 0')
      .optional()
      .or(z.literal('')),
    
    city: z
      .string()
      .min(2, 'City is required')
      .max(50, 'City name is too long'),
    
    address: z
      .string()
      .min(10, 'Please provide a complete address')
      .max(200, 'Address is too long'),
    
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
    
    consentGiven: z
      .boolean()
      .refine((val) => val === true, {
        message: 'You must provide consent to proceed',
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ApplicationSubmitData = z.infer<typeof applicationSubmitSchema>;

// ====================
// LOGIN SCHEMA
// ====================

export const loginSchema = z.object({
  idNumber: z
    .string()
    .min(13, 'ID number must be 13 digits')
    .max(13, 'ID number must be 13 digits')
    .regex(/^\d{13}$/, 'ID number must be exactly 13 digits')
    .refine((id) => validateSAID(id).valid, {
      message: 'Invalid SA ID number',
    }),
  
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
});

export type LoginData = z.infer<typeof loginSchema>;

// ====================
// ADMIN REVIEW SCHEMAS
// ====================

export const addFieldFlagSchema = z.object({
  field: z
    .string()
    .min(1, 'Field name is required')
    .max(50, 'Field name is too long'),
  
  issue: z.enum(['missing', 'unclear', 'suspicious', 'incomplete']),
  
  note: z
    .string()
    .max(500, 'Note is too long')
    .optional()
    .or(z.literal('')),
});

export type AddFieldFlagData = z.infer<typeof addFieldFlagSchema>;

export const addAdminNoteSchema = z.object({
  note: z
    .string()
    .min(1, 'Note cannot be empty')
    .max(1000, 'Note is too long (max 1000 characters)'),
});

export type AddAdminNoteData = z.infer<typeof addAdminNoteSchema>;

// ====================
// HELPER FUNCTIONS
// ====================

/**
 * Validate South African ID number
 * Returns true if valid
 */
export function validateSouthAfricanId(idNumber: string): boolean {
  if (!/^\d{13}$/.test(idNumber)) return false;
  
  // Validate date of birth (first 6 digits: YYMMDD)
  const month = parseInt(idNumber.substring(2, 4));
  const day = parseInt(idNumber.substring(4, 6));
  
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  
  // Validate citizenship (10th digit: 0 = SA citizen, 1 = permanent resident)
  const citizenship = parseInt(idNumber[10]);
  if (citizenship !== 0 && citizenship !== 1) return false;
  
  // Luhn algorithm validation (checksum)
  const digits = idNumber.split('').map(Number);
  let sum = 0;
  
  for (let i = 0; i < 12; i++) {
    if (i % 2 === 0) {
      sum += digits[i];
    } else {
      const doubled = digits[i] * 2;
      sum += doubled > 9 ? doubled - 9 : doubled;
    }
  }
  
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === digits[12];
}

/**
 * Validate South African phone number
 */
export function validateSouthAfricanPhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone);
}

/**
 * Extract age from South African ID number
 */
export function getAgeFromSaId(idNumber: string): number | null {
  if (!/^\d{13}$/.test(idNumber)) return null;
  
  const yearDigits = parseInt(idNumber.substring(0, 2));
  const currentYear = new Date().getFullYear();
  const currentCentury = Math.floor(currentYear / 100) * 100;
  const lastCentury = currentCentury - 100;
  
  // Assume 20th century for years > current year's last 2 digits
  const birthYear = yearDigits > (currentYear % 100) 
    ? lastCentury + yearDigits 
    : currentCentury + yearDigits;
  
  return currentYear - birthYear;
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
  if (!/^0\d{9}$/.test(phone)) return phone;
  
  // Format as 0XX XXX XXXX
  return `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}`;
}
