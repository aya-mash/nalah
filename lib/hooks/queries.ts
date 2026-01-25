'use client';

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { getPromoter, getAllPromoters, getActivePromoter } from '@/lib/firebase/firestore';
import type { Promoter } from '@/lib/firebase/firestore';

// Query keys for cache management
export const queryKeys = {
  promoter: (uid: string | null) => ['promoter', uid] as const,
  promoters: () => ['promoters'] as const,
  publicPromoter: (uid: string) => ['publicPromoter', uid] as const,
};

/**
 * Fetch single promoter by UID (for promoter dashboard)
 * Returns null if user not authenticated or promoter not found
 */
export function usePromoter(uid: string | null): UseQueryResult<Promoter | null> {
  return useQuery({
    queryKey: queryKeys.promoter(uid),
    queryFn: async () => {
      if (!uid) return null;
      return await getPromoter(uid);
    },
    enabled: !!uid,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Fetch all promoters (for admin dashboard)
 */
export function usePromoters(): UseQueryResult<Promoter[]> {
  return useQuery({
    queryKey: queryKeys.promoters(),
    queryFn: async () => {
      return await getAllPromoters();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Fetch active promoter for public profile
 * Returns null if promoter not found or not active
 */
export function usePublicPromoter(uid: string): UseQueryResult<Promoter | null> {
  return useQuery({
    queryKey: queryKeys.publicPromoter(uid),
    queryFn: async () => {
      return await getActivePromoter(uid);
    },
    staleTime: 10 * 60 * 1000, // 10 minutes (public profiles change rarely)
  });
}
