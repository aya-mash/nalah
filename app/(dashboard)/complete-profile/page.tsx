'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { motion } from 'framer-motion';
import { LogOut, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FileInput } from '@/components/ui/FileInput';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/hooks/useAuth';
import { getPromoter, type Promoter } from '@/lib/firebase/firestore';
import { updatePromoter } from '@/app/actions/promoter';
import { uploadPromoterImage } from '@/lib/firebase/storage';
import { signOut } from '@/lib/firebase/auth';
import { toast } from 'sonner';

const validationSchema = Yup.object({
  facePhoto: Yup.mixed<File>()
    .required('Face photo is required')
    .test('fileType', 'Face photo must be an image', (value) => {
      if (!value) return false;
      if (value instanceof File) {
        return value.type.startsWith('image/');
      }
      return false;
    })
    .test('fileSize', 'Face photo must be less than 5MB', (value) => {
      if (!value) return false;
      if (value instanceof File) {
        return value.size <= 5 * 1024 * 1024; // 5MB
      }
      return false;
    }),
  bodyPhoto: Yup.mixed<File>()
    .required('Full body photo is required')
    .test('fileType', 'Body photo must be an image', (value) => {
      if (!value) return false;
      if (value instanceof File) {
        return value.type.startsWith('image/');
      }
      return false;
    })
    .test('fileSize', 'Body photo must be less than 5MB', (value) => {
      if (!value) return false;
      if (value instanceof File) {
        return value.size <= 5 * 1024 * 1024; // 5MB
      }
      return false;
    }),
});

export default function CompleteProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [promoter, setPromoter] = useState<Promoter | null>(null);
  const [promoterLoading, setPromoterLoading] = useState(true);

  // Fetch promoter data
  useEffect(() => {
    if (user?.uid) {
      getPromoter(user.uid)
        .then(data => setPromoter(data))
        .catch(err => console.error('Failed to fetch promoter:', err))
        .finally(() => setPromoterLoading(false));
    }
  }, [user?.uid]);

  useEffect(() => {
    // Redirect if not authenticated
    if (!authLoading && !user) {
      router.replace('/login');
      return;
    }

    // Redirect if profile is already complete
    if (!promoterLoading && promoter?.profileComplete) {
      router.replace('/promoter');
      return;
    }
  }, [user, promoter, authLoading, promoterLoading, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const formik = useFormik({
    initialValues: {
      facePhoto: null as File | null,
      bodyPhoto: null as File | null,
    },
    validationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      if (!values.facePhoto || !values.bodyPhoto || !user?.uid) return;

      try {
        // Upload images
        const facePhotoUrl = await uploadPromoterImage(user.uid, values.facePhoto, 'face');
        const bodyPhotoUrl = await uploadPromoterImage(user.uid, values.bodyPhoto, 'body');

        // Update promoter with server action
        const result = await updatePromoter(user.uid, {
          facePhotoUrl,
          bodyPhotoUrl,
          profileComplete: true,
        });

        if (!result.success) {
          throw new Error(result.error);
        }

        toast.success('Profile completed successfully!');
        router.replace('/promoter');
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Failed to complete profile. Please try again.'
        );
      }
    },
  });

  // Show loading state while checking authentication and profile status
  if (authLoading || promoterLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-[#F2C94C] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render form if user is not authenticated or profile is complete
  // (redirects will happen via useEffect)
  if (!user || promoter?.profileComplete) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40"
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 min-w-0">
              <button
                onClick={() => router.back()}
                className="text-gray-600 hover:text-gray-900 transition-colors p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg flex-shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <h1 className="text-sm sm:text-base lg:text-xl font-bold text-gray-900 truncate">Complete Your Profile</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <span className="hidden sm:inline text-xs sm:text-sm text-gray-600 truncate max-w-[120px] lg:max-w-none">{user?.email}</span>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="flex items-center justify-center px-3 sm:px-4 py-6 sm:py-12">
      <Card className="w-full max-w-2xl">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Photos</h2>
          <p className="text-gray-600">
            Upload your photos to complete your promoter application
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-6">
          {/* Face Photo */}
          <FileInput
            id="facePhoto"
            label="Face Photo"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0] || null;
              await formik.setFieldValue('facePhoto', file);
              await formik.setFieldTouched('facePhoto', true);
              formik.validateField('facePhoto');
            }}
            file={formik.values.facePhoto}
            error={formik.touched.facePhoto ? formik.errors.facePhoto as string : undefined}
            helperText="Clear, well-lit photo of your face (max 5MB)"
            required
          />

          {/* Body Photo */}
          <FileInput
            id="bodyPhoto"
            label="Full Body Photo"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0] || null;
              await formik.setFieldValue('bodyPhoto', file);
              await formik.setFieldTouched('bodyPhoto', true);
              formik.validateField('bodyPhoto');
            }}
            file={formik.values.bodyPhoto}
            error={formik.touched.bodyPhoto ? formik.errors.bodyPhoto as string : undefined}
            helperText="Full body photo showing your appearance (max 5MB)"
            required
          />

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={
              !formik.values.facePhoto || 
              !formik.values.bodyPhoto || 
              formik.isSubmitting || 
              !!formik.errors.facePhoto ||
              !!formik.errors.bodyPhoto
            }
            className="w-full"
          >
            {formik.isSubmitting ? 'Uploading...' : 'Complete Profile'}
          </Button>

          {/* Help Text */}
          <p className="text-sm text-gray-600 text-center">
            These photos will be reviewed by our admin team. Make sure they clearly show your face
            and full body.
          </p>
        </form>
      </Card>
      </div>
    </div>
  );
}
