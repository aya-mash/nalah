'use client';

import { useEffect, useState } from 'react';
import { getAllPromoters } from '@/lib/firebase/firestore';
import AdminDashboardClient from './AdminDashboardClient';
import type { Promoter } from '@/lib/firebase/firestore';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';

function serializePromoters(promoters: Promoter[]): any[] {
  return promoters.map(p => ({
    ...p,
    createdAt: p.createdAt ? { seconds: p.createdAt.seconds, nanoseconds: p.createdAt.nanoseconds } : null,
    updatedAt: p.updatedAt ? { seconds: p.updatedAt.seconds, nanoseconds: p.updatedAt.nanoseconds } : null,
    reviewedAt: p.reviewedAt ? { seconds: p.reviewedAt.seconds, nanoseconds: p.reviewedAt.nanoseconds } : null,
    flags: p.flags?.map(f => ({
      ...f,
      flaggedAt: f.flaggedAt ? { seconds: f.flaggedAt.seconds, nanoseconds: f.flaggedAt.nanoseconds } : null,
    })),
    adminNotes: p.adminNotes?.map(n => ({
      ...n,
      createdAt: n.createdAt ? { seconds: n.createdAt.seconds, nanoseconds: n.createdAt.nanoseconds } : null,
    })),
  }));
}

export default function AdminDashboard() {
  const { user, isAdminUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [promoters, setPromoters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
      return;
    }

    if (!authLoading && user && !isAdminUser) {
      router.replace('/promoter');
      return;
    }

    if (!authLoading && user && isAdminUser) {
      getAllPromoters()
        .then(data => {
          setPromoters(serializePromoters(data));
          setLoading(false);
        })
        .catch(err => {
          console.error('Error fetching promoters:', err);
          setError(err.message);
          setLoading(false);
        });
    }
  }, [user, isAdminUser, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600">Error: {error}</div>
      </div>
    );
  }

  return <AdminDashboardClient initialPromoters={promoters} />;
}
