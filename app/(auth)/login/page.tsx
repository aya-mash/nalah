'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { signIn, signOut } from '@/lib/firebase/auth';
import { getPromoterByIdNumber, checkIsAdmin } from '@/lib/firebase/firestore';
import { validateSAIdNumber } from '@/lib/utils/validation';
import { useRateLimit } from '@/lib/hooks/useRateLimit';
import { useAuth } from '@/lib/hooks/useAuth';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const { user, isAdminUser, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [isRateLimited, checkRateLimit] = useRateLimit(3000);

  // Redirect if already logged in
  useEffect(() => {
    // Don't redirect during active login attempt
    if (loading) return;
    
    if (!authLoading && user) {
      // Check admin status first to prevent flickering
      if (isAdminUser === true) {
        router.replace('/admin');
      } else if (isAdminUser === false) {
        router.replace('/promoter');
      }
      // If isAdminUser is still undefined, wait for it to be determined
    }
  }, [user, isAdminUser, authLoading, loading, router]);

  // Don't render the form if user is already authenticated
  if (authLoading || user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#1a1a1a] to-[#2a2a2a] flex items-center justify-center">
        <div className="text-[#f2c94c] text-lg">Loading...</div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setValidationError('');
    
    if (!checkRateLimit()) {
      setError('Please wait a moment before trying again.');
      return;
    }
    
    setLoading(true);

    try {
      if (isAdminLogin) {
        // Admin login with email/password
        if (!email || !password) {
          setError('Please enter email and password.');
          setLoading(false);
          return;
        }
        
        const userCredential = await signIn(email, password);
        
        const isUserAdmin = await checkIsAdmin(userCredential.user.uid);
        if (isUserAdmin) {
          // Admin login successful - redirect directly, don't wait for useEffect
          setLoading(false);
          router.replace('/admin');
        } else {
          // Sign out non-admin users who try admin login
          await signOut();
          setError('This account does not have admin privileges. Please use Promoter Login.');
          setLoading(false);
        }
      } else {
        // Promoter login with ID number
        console.log('[LOGIN] Promoter login attempt with ID:', idNumber);
        
        const idValidation = validateSAIdNumber(idNumber);
        if (idValidation) {
          console.log('[LOGIN] ID validation failed:', idValidation);
          setValidationError(idValidation);
          setLoading(false);
          return;
        }

        const normalizedId = idNumber.replace(/\s/g, '');
        console.log('[LOGIN] Normalized ID:', normalizedId);
        
        try {
          const authData = await getPromoterByIdNumber(normalizedId);
          console.log('[LOGIN] Auth data found:', authData ? 'YES' : 'NO', authData?.email);
          
          if (!authData) {
            console.log('[LOGIN] No account found for ID:', normalizedId);
            setError('No account found with this ID number. Please check your ID or apply first.');
            setLoading(false);
            return;
          }

          console.log('[LOGIN] Attempting sign-in with email:', authData.email);
          const userCredential = await signIn(authData.email, password);
          console.log('[LOGIN] Sign-in successful, UID:', userCredential.user.uid);
          
          // Now fetch the full profile (user is authenticated)
          const { getPromoter } = await import('@/lib/firebase/firestore');
          const freshPromoter = await getPromoter(userCredential.user.uid);
          console.log('[LOGIN] Fresh promoter profileComplete:', freshPromoter?.profileComplete);
          
          setLoading(false);
          
          if (freshPromoter && !freshPromoter.profileComplete) {
            router.replace('/complete-profile');
          } else {
            const isUserAdmin = await checkIsAdmin(userCredential.user.uid);
            if (isUserAdmin) {
              router.replace('/admin');
            } else {
              router.replace('/promoter');
            }
          }
        } catch (promoterError) {
          console.error('[LOGIN] Error fetching promoter by ID:', promoterError);
          setError('Unable to find account. Please check your ID number and try again.');
          setLoading(false);
          return;
        }
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err) {
        const errorCode = (err as { code: string }).code;
        if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password') {
          setError('Invalid ID number or password. Please check your credentials.');
        } else if (errorCode === 'auth/network-request-failed') {
          setError('Network error. Please check your internet connection and try again.');
        } else if (errorCode === 'auth/too-many-requests') {
          setError('Too many failed attempts. Please try again later.');
        } else {
          setError('Login failed. Please try again.');
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="flex items-center justify-center px-6 py-20">
        <div className="max-w-md w-full">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#F2C94C] rounded-2xl shadow-glow mb-6">
              <svg className="w-8 h-8 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-[#0B0B0B] mb-3">Welcome Back</h1>
            <p className="text-gray-600 text-lg">
              {isAdminLogin ? 'Admin Login' : 'Access your promoter dashboard'}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="!shadow-elegant-xl">
            <div className="mb-6 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAdminLogin(false);
                  setError('');
                  setEmail('');
                }}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  !isAdminLogin
                    ? 'bg-[#f2c94c] text-[#0b0b0b]'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Promoter Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdminLogin(true);
                  setError('');
                  setValidationError('');
                  setIdNumber('');
                }}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  isAdminLogin
                    ? 'bg-[#f2c94c] text-[#0b0b0b]'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Admin Login
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-start gap-3 animate-fade-in">
                <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <p className="text-red-800 font-semibold">Login Failed</p>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {isAdminLogin ? (
                <Input
                  label="Email"
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  required
                  placeholder="admin@example.com"
                  autoComplete="email"
                />
              ) : (
                <Input
                  label="ID Number"
                  type="text"
                  id="idNumber"
                  value={idNumber}
                  onChange={(e) => {
                    setIdNumber(e.target.value);
                    setValidationError('');
                    setError('');
                  }}
                  required
                  placeholder="Enter your 13-digit ID number"
                  helperText="Use the same ID number you provided during application"
                  error={validationError}
                />
              )}

              <Input
                label="Password"
                type="password"
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                required
                placeholder="Enter your password"
              />

              <div className="flex items-center justify-end">
                <Link href="/forgot-password" className="text-sm text-gray-600 hover:text-[#0B0B0B] transition-colors font-medium">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={
                  loading || 
                  isRateLimited || 
                  !password ||
                  (isAdminLogin ? !email : !idNumber)
                }
                loading={loading}
                fullWidth
                size="lg"
              >
                {loading ? 'Signing in...' : isRateLimited ? 'Please wait...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-center text-sm text-gray-600">
                Don&apos;t have an account?{' '}
                <Link href="/apply" className="text-[#0B0B0B] font-semibold hover:text-[#F2C94C] transition-colors">
                  Apply here
                </Link>
              </p>
            </div>
          </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-6 text-center"
          >
            <Link href="/" className="text-sm text-gray-600 hover:text-[#0b0b0b] transition-colors inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to home
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
