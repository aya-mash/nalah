'use client';

import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { updatePromoter, createPromoter } from '@/lib/firebase/firestore';
import { uploadPromoterImage } from '@/lib/firebase/storage';
import { createUser } from '@/lib/firebase/auth';
import { queryKeys } from './queries';
import type { Promoter } from '@/lib/firebase/firestore';

/**
 * Mutation for updating promoter profile
 * Automatically invalidates promoter queries on success
 */
export function useUpdatePromoter(uid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<Promoter>) => {
      await updatePromoter(uid, updates);
    },
    onSuccess: () => {
      // Invalidate related queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.promoter(uid) });
      queryClient.invalidateQueries({ queryKey: queryKeys.promoters() });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicPromoter(uid) });
    },
  });
}

/**
 * Mutation for updating promoter status (admin only)
 */
export function useUpdatePromoterStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ uid, status }: { uid: string; status: 'pending' | 'active' | 'inactive' }) => {
      await updatePromoter(uid, { status });
    },
    onSuccess: (_, variables) => {
      // Invalidate all promoter queries
      queryClient.invalidateQueries({ queryKey: queryKeys.promoter(variables.uid) });
      queryClient.invalidateQueries({ queryKey: queryKeys.promoters() });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicPromoter(variables.uid) });
    },
  });
}

interface SubmitApplicationData {
  fullName: string;
  idNumber: string;
  city: string;
  address: string;
  phone: string;
  altPhone: string;
  facePhoto: File;
  bodyPhoto: File;
}

/**
 * Mutation for submitting new promoter application
 * Handles user creation, image uploads, and promoter document creation
 */
export function useSubmitApplication(): UseMutationResult<
  { uid: string; password: string },
  Error,
  SubmitApplicationData
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SubmitApplicationData) => {
      // 1. Create Firebase Auth user
      const email = `${data.idNumber.replace(/\s/g, '')}@promoter.nalah.local`;
      const password = data.idNumber.replace(/\s/g, '');
      const userCredential = await createUser(email, password);
      const uid = userCredential.user.uid;

      try {
        // 2. Upload images
        const facePhotoUrl = await uploadPromoterImage(uid, data.facePhoto, 'face');
        const bodyPhotoUrl = await uploadPromoterImage(uid, data.bodyPhoto, 'body');

        // 3. Create promoter document
        await createPromoter(uid, {
          fullName: data.fullName,
          idNumber: data.idNumber,
          city: data.city,
          address: data.address,
          phone: data.phone,
          altPhone: data.altPhone,
          facePhotoUrl,
          bodyPhotoUrl,
          status: 'pending',
          consentGiven: true,
        });

        return { uid, password };
      } catch (error) {
        // If image upload or document creation fails, cleanup might be needed
        // For now, we'll let the error propagate
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidate promoters list for admin dashboard
      queryClient.invalidateQueries({ queryKey: queryKeys.promoters() });
    },
  });
}

/**
 * Mutation for uploading promoter images
 * Can be used standalone or as part of profile updates
 */
export function useUploadPromoterImage(uid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, type }: { file: File; type: 'face' | 'body' }) => {
      return await uploadPromoterImage(uid, file, type);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.promoter(uid) });
      queryClient.invalidateQueries({ queryKey: queryKeys.promoters() });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicPromoter(uid) });
    },
  });
}
