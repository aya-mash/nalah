'use client';

import { useEffect, useState } from 'react';
import { getPromoter } from '@/lib/firebase/firestore';
import type { Promoter } from '@/lib/firebase/firestore';

export function usePromoter(uid: string | null) {
  const [promoter, setPromoter] = useState<Promoter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    let mounted = true;

    getPromoter(uid)
      .then((data) => {
        if (mounted) {
          setPromoter(data);
          setError(null);
        }
      })
      .catch(() => {
        if (mounted) {
          setError('Failed to load profile');
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [uid]);

  const refresh = async () => {
    if (!uid) return;
    
    setLoading(true);
    try {
      const data = await getPromoter(uid);
      setPromoter(data);
      setError(null);
    } catch {
      setError('Failed to refresh profile');
    } finally {
      setLoading(false);
    }
  };

  return { promoter, loading, error, refresh };
}
