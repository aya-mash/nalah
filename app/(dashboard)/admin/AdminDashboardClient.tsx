'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from '@/lib/firebase/auth';
import { useAuth } from '@/lib/hooks/useAuth';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import type { Promoter, PromoterStatus, ReviewStatus } from '@/lib/firebase/firestore';

// New modular components
import PromoterTable from '@/components/admin/PromoterTable';
import FilterBar from '@/components/admin/FilterBar';
import StatsCards from '@/components/admin/StatsCards';
import BulkActionsBar from '@/components/admin/BulkActionsBar';
import PromoterDialog from '@/components/admin/PromoterDialog';

// Import API hooks (not using yet but prepared for next iteration)
// import {
//   useApprovePromoter,
//   useRejectPromoter,
//   useMarkNeedsReview,
//   useAddFieldFlag,
//   useRemoveFieldFlag,
//   useAddAdminNote,
// } from '@/lib/api/promoters';

interface AdminDashboardClientProps {
  initialPromoters: Promoter[];
}

export default function AdminDashboardClient({ initialPromoters }: AdminDashboardClientProps) {
  const router = useRouter();
  const { user, isAdminUser, loading } = useAuth();
  
  // State
  const [promoters, setPromoters] = useState(initialPromoters);
  const [statusFilter, setStatusFilter] = useState<PromoterStatus | 'all'>('all');
  const [reviewFilter, setReviewFilter] = useState<ReviewStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedPromoter, setSelectedPromoter] = useState<Promoter | null>(null);
  
  // Redirect if not admin
  useEffect(() => {
    if (!loading && !isAdminUser) {
      toast.error('Admin access required');
      router.replace('/promoter');
    }
  }, [isAdminUser, loading, router]);

  // Computed stats
  const stats = useMemo(() => {
    const total = promoters.length;
    const active = promoters.filter(p => p.status === 'active').length;
    const pending = promoters.filter(p => p.status === 'pending').length;
    const inactive = promoters.filter(p => p.status === 'inactive').length;
    const reviewPending = promoters.filter(p => p.reviewStatus === 'pending').length;
    const reviewApproved = promoters.filter(p => p.reviewStatus === 'approved').length;
    const needsReview = promoters.filter(p => p.reviewStatus === 'needs_review').length;
    
    return { total, active, pending, inactive, reviewPending, reviewApproved, needsReview };
  }, [promoters]);

  // Filtered promoters
  const filteredPromoters = useMemo(() => {
    let filtered = [...promoters];
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }
    
    if (reviewFilter !== 'all') {
      filtered = filtered.filter(p => p.reviewStatus === reviewFilter);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.idNumber.includes(searchQuery) ||
        p.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  }, [promoters, statusFilter, reviewFilter, searchQuery]);

  // Handlers
  const handleToggleSelect = (uid: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(uid)) {
      newSet.delete(uid);
    } else {
      newSet.add(uid);
    }
    setSelectedIds(newSet);
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.size === filteredPromoters.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredPromoters.map(p => p.uid)));
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.size === 0 || !user?.uid) return;
    
    // TODO: Replace with useApprovePromoter mutation hook
    toast.info(`Bulk approve ${selectedIds.size} promoters (not yet implemented)`);
    setSelectedIds(new Set());
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // CMD/CTRL + K: Focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('search')?.focus();
      }
      
      // ESC: Close dialog
      if (e.key === 'Escape' && selectedPromoter) {
        setSelectedPromoter(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedPromoter]);

  // Show loading state while checking admin access
  if (loading || !isAdminUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-[#F2C94C] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Fully Responsive */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4">
          <div className="flex items-center justify-between gap-2">
            {/* Left: Home + Title */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                onClick={() => router.push('/')}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 sm:px-3 sm:py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                aria-label="Go home"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="hidden sm:inline text-sm font-medium">Home</span>
              </button>
              <div className="hidden sm:block h-5 w-px bg-gray-300"></div>
              <h1 className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 truncate">Admin Dashboard</h1>
            </div>
            
            {/* Right: Email + Sign Out */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <span className="hidden md:inline text-xs sm:text-sm text-gray-600 truncate max-w-[150px] lg:max-w-none">
                {user?.email}
              </span>
              <button
                onClick={handleSignOut}
                className="px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Responsive Padding */}
      <main className="max-w-[1600px] mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 space-y-4 sm:space-y-6">
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <StatsCards {...stats} />
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            reviewFilter={reviewFilter}
            onReviewFilterChange={setReviewFilter}
          />
        </motion.div>

        {/* Bulk Actions */}
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <BulkActionsBar
              selectedCount={selectedIds.size}
              onBulkApprove={handleBulkApprove}
              onClearSelection={handleClearSelection}
            />
          </motion.div>
        )}

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <PromoterTable
            promoters={filteredPromoters}
            onSelectPromoter={setSelectedPromoter}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
          />
        </motion.div>
      </main>

      {/* Promoter Details Dialog */}
      {selectedPromoter && (
        <PromoterDialog
          promoter={selectedPromoter}
          isOpen={!!selectedPromoter}
          onClose={() => setSelectedPromoter(null)}
          onNext={() => {
            const currentIndex = filteredPromoters.findIndex(p => p.uid === selectedPromoter.uid);
            if (currentIndex >= 0 && currentIndex < filteredPromoters.length - 1) {
              setSelectedPromoter(filteredPromoters[currentIndex + 1]);
            }
          }}
          onPrev={() => {
            const currentIndex = filteredPromoters.findIndex(p => p.uid === selectedPromoter.uid);
            if (currentIndex > 0) {
              setSelectedPromoter(filteredPromoters[currentIndex - 1]);
            }
          }}
          currentIndex={filteredPromoters.findIndex(p => p.uid === selectedPromoter.uid)}
          totalCount={filteredPromoters.length}
          onUpdate={(updated) => {
            // Update in local state
            setSelectedPromoter(updated);
            // Update promoters array
            setPromoters(prev => prev.map(p => p.uid === updated.uid ? updated : p));
          }}
        />
      )}
    </div>
  );
}
