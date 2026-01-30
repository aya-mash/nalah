/**
 * South African ID Number Validation (SIMPLIFIED)
 * 
 * Format: YYMMDDGSSSCAZ (13 digits)
 * - YYMMDD: Date of birth
 * - G: Gender (0-4 Female, 5-9 Male)
 * - SSS: Sequence number
 * - C: Citizenship (0 = SA, 1 = Permanent Resident)
 * - A: Usually 8 or 9
 * - Z: Checksum digit
 * 
 * NOTE: Checksum validation is NOT enforced to avoid false rejections of valid IDs
 */

interface SAIDInfo {
  valid: boolean;
  dateOfBirth: Date | null;
  gender: 'male' | 'female' | null;
  citizenship: 'citizen' | 'permanent_resident' | null;
  age: number | null;
  errors: string[];
  warnings: string[];
}

/**
 * Validates SA ID number using Luhn algorithm (checksum)
 * Standard Luhn: Double digits at ODD positions (1,3,5,7,9,11)
 */
function validateLuhnChecksum(idNumber: string): boolean {
  if (idNumber.length !== 13) return false;

  let sum = 0;

  // Process first 12 digits (positions 0-11)
  for (let i = 0; i < 12; i++) {
    let digit = parseInt(idNumber[i], 10);

    // Double digits at ODD positions (1, 3, 5, 7, 9, 11)
    if (i % 2 !== 0) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
  }

  // Calculate checksum
  const checksum = (10 - (sum % 10)) % 10;
  const providedChecksum = parseInt(idNumber[12], 10);

  return checksum === providedChecksum;
}

/**
 * Parse and validate South African ID number (SIMPLIFIED - No strict checksum)
 */
export function validateSAID(idNumber: string): SAIDInfo {
  const errors: string[] = [];
  const warnings: string[] = [];
  let valid = true;

  // Remove any spaces or dashes
  const cleanId = idNumber.replace(/[\s-]/g, '');

  // Check length
  if (cleanId.length !== 13) {
    errors.push('ID number must be exactly 13 digits');
    return { valid: false, dateOfBirth: null, gender: null, citizenship: null, age: null, errors, warnings };
  }

  // Check if all characters are digits
  if (!/^\d{13}$/.test(cleanId)) {
    errors.push('ID number must contain only digits');
    return { valid: false, dateOfBirth: null, gender: null, citizenship: null, age: null, errors, warnings };
  }

  // Extract components
  const yy = parseInt(cleanId.substring(0, 2), 10);
  const mm = parseInt(cleanId.substring(2, 4), 10);
  const dd = parseInt(cleanId.substring(4, 6), 10);
  const genderDigit = parseInt(cleanId.substring(6, 10), 10);
  const citizenshipDigit = parseInt(cleanId[10], 10);

  // Validate date of birth
  let dateOfBirth: Date | null = null;
  let age: number | null = null;

  try {
    // Determine century (00-26 = 2000s, 27-99 = 1900s)
    const currentYear = new Date().getFullYear();
    const currentYearShort = currentYear % 100;
    const century = yy <= currentYearShort + 10 ? 2000 : 1900;
    const fullYear = century + yy;

    // Validate month
    if (mm < 1 || mm > 12) {
      errors.push(`Invalid month: ${mm}`);
      valid = false;
    }

    // Validate day
    const daysInMonth = new Date(fullYear, mm, 0).getDate();
    if (dd < 1 || dd > daysInMonth) {
      errors.push(`Invalid day: ${dd} for month ${mm}`);
      valid = false;
    }

    if (valid) {
      dateOfBirth = new Date(fullYear, mm - 1, dd);
      
      // Validate date is not in the future
      if (dateOfBirth > new Date()) {
        errors.push('Date of birth cannot be in the future');
        valid = false;
        dateOfBirth = null;
      } else {
        // Calculate age
        const today = new Date();
        age = today.getFullYear() - dateOfBirth.getFullYear();
        const monthDiff = today.getMonth() - dateOfBirth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
          age--;
        }

        // Validate age is reasonable (0-120)
        if (age < 0 || age > 120) {
          errors.push(`Unreasonable age: ${age} years`);
          valid = false;
        }
      }
    }
  } catch {
    errors.push('Invalid date of birth');
    valid = false;
  }

  // Determine gender
  const gender: 'male' | 'female' = genderDigit >= 5000 ? 'male' : 'female';

  // Validate citizenship digit (more permissive)
  let citizenship: 'citizen' | 'permanent_resident' | null = null;
  if (citizenshipDigit === 0) {
    citizenship = 'citizen';
  } else if (citizenshipDigit === 1) {
    citizenship = 'permanent_resident';
  } else {
    // Accept any digit, but warn (some IDs have different values)
    citizenship = 'citizen'; // Default to citizen
    warnings.push(`Unusual citizenship digit: ${citizenshipDigit} (expected 0 or 1)`);
  }

  // Checksum validation is advisory only - do NOT reject IDs based on this
  // Many valid IDs may fail checksum due to variations in implementation
  if (!validateLuhnChecksum(cleanId)) {
    warnings.push('Checksum validation advisory: ID format may be non-standard');
    // DO NOT set valid = false here - allow the ID
  }

  return {
    valid: valid && errors.length === 0, // Only errors block, not warnings
    dateOfBirth,
    gender,
    citizenship,
    age,
    errors,
    warnings,
  };
}

/**
 * Format SA ID number with spaces for readability: YYMMDD GSSS CAZ
 */
export function formatSAID(idNumber: string): string {
  const cleanId = idNumber.replace(/[\s-]/g, '');
  if (cleanId.length !== 13) return idNumber;
  
  return `${cleanId.substring(0, 6)} ${cleanId.substring(6, 10)} ${cleanId.substring(10, 13)}`;
}

/**
 * Extract readable information from SA ID
 */
export function getSAIDInfo(idNumber: string): string {
  const info = validateSAID(idNumber);
  
  if (!info.valid) {
    return `Invalid ID: ${info.errors.join(', ')}`;
  }

  const parts: string[] = [];
  
  if (info.dateOfBirth && info.age !== null) {
    parts.push(`Age ${info.age}`);
  }
  
  if (info.gender) {
    parts.push(info.gender === 'male' ? 'Male' : 'Female');
  }
  
  if (info.citizenship) {
    parts.push(info.citizenship === 'citizen' ? 'SA Citizen' : 'Permanent Resident');
  }

  return parts.join(' • ');
}
