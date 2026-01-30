/**
 * Validates South African ID number (13 digits)
 */
export function validateSAIdNumber(idNumber: string): string | null {
  const cleanId = idNumber.replace(/\s/g, '');
  
  if (!cleanId) {
    return 'ID number is required';
  }
  
  if (!/^\d+$/.test(cleanId)) {
    return 'ID number must contain only numbers';
  }
  
  if (cleanId.length !== 13) {
    return 'South African ID number must be exactly 13 digits';
  }
  
  return null;
}

/**
 * Validates phone number (10 digits)
 */
export function validatePhoneNumber(phone: string): string | null {
  const cleanPhone = phone.replace(/\s/g, '').replace(/[-()]/g, '');
  
  if (!cleanPhone) {
    return 'Phone number is required';
  }
  
  if (!/^\d+$/.test(cleanPhone)) {
    return 'Phone number must contain only numbers';
  }
  
  if (cleanPhone.length < 10) {
    return 'Phone number must be at least 10 digits';
  }
  
  return null;
}

/**
 * Validates full name (minimum 2 words)
 */
export function validateFullName(name: string): string | null {
  const trimmedName = name.trim();
  
  if (!trimmedName) {
    return 'Full name is required';
  }
  
  if (trimmedName.length < 3) {
    return 'Name must be at least 3 characters';
  }
  
  const words = trimmedName.split(/\s+/);
  if (words.length < 2) {
    return 'Please enter both first and last name';
  }
  
  return null;
}

/**
 * Validates password strength
 * Requirements: 8+ characters, uppercase, lowercase, number
 */
export function validatePassword(password: string): string | null {
  if (!password) {
    return 'Password is required';
  }
  
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  
  return null;
}

/**
 * Validates password confirmation matches
 */
export function validatePasswordMatch(password: string, confirmPassword: string): string | null {
  if (!confirmPassword) {
    return 'Please confirm your password';
  }
  
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  
  return null;
}

/**
 * Validates email address format
 */
export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  
  if (!trimmed) {
    return 'Email address is required';
  }
  
  // Basic email regex pattern
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailPattern.test(trimmed)) {
    return 'Please enter a valid email address';
  }
  
  return null;
}
