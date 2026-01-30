'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { toast } from 'sonner';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/lib/hooks/useAuth';
import { computeCompletenessScore } from '@/lib/firebase/firestore';
import type { Promoter, PromoterStatus, ReviewStatus, FieldFlag, AdminNote } from '@/lib/firebase/firestore';
import ImageLightbox from './ImageLightbox';
import {
  approvePromoter,
  rejectPromoter,
  markNeedsReview,
  addFieldFlag as addFieldFlagAction,
  removeFieldFlag as removeFieldFlagAction,
  addAdminNote as addAdminNoteAction,
  updatePromoterStatus,
} from '@/app/actions/promoter';

interface PromoterDialogProps {
  promoter: Promoter;
  isOpen: boolean;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  currentIndex?: number;
  totalCount?: number;
  onUpdate?: (updatedPromoter: Promoter) => void;
}

export default function PromoterDialog({
  promoter: initialPromoter,
  isOpen,
  onClose,
  onNext,
  onPrev,
  currentIndex,
  totalCount,
  onUpdate,
}: PromoterDialogProps) {
  const { user } = useAuth();
  const [promoter, setPromoter] = useState(initialPromoter);
  const [updating, setUpdating] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showAddFlag, setShowAddFlag] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);

  // Flag form state
  const [newFlagField, setNewFlagField] = useState('');
  const [newFlagIssue, setNewFlagIssue] = useState<'missing' | 'unclear' | 'suspicious' | 'incomplete'>('unclear');
  const [newFlagNote, setNewFlagNote] = useState('');

  // Note form state
  const [newNote, setNewNote] = useState('');

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const images = [
    { url: promoter.facePhotoUrl, label: 'Face Photo' },
    { url: promoter.bodyPhotoUrl, label: 'Body Photo' },
    ...(promoter.galleryPhotos || []).map((url, idx) => ({ url, label: `Gallery ${idx + 1}` })),
  ].filter(img => img.url);

  // Update local state when promoter prop changes
  useEffect(() => {
    setPromoter(initialPromoter);
  }, [initialPromoter]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'escape':
          onClose();
          break;
        case 'arrowright':
          if (onNext) onNext();
          break;
        case 'arrowleft':
          if (onPrev) onPrev();
          break;
        case 'a':
          if (promoter.reviewStatus !== 'approved' && !updating) {
            handleApprove();
          }
          break;
        case 'r':
          if (promoter.reviewStatus !== 'rejected' && !updating) {
            setShowRejectConfirm(true);
          }
          break;
        case 'f':
          if (promoter.reviewStatus !== 'needs_review' && !updating) {
            handleMarkNeedsReview();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onClose, onNext, onPrev, promoter.reviewStatus, updating]);

  const completeness = computeCompletenessScore(promoter) || 0;

  const handleApprove = async () => {
    if (!user?.uid) return;

    if (completeness < 70) {
      if (!confirm(`Profile is only ${completeness}% complete. Approve anyway?`)) {
        return;
      }
    }

    setUpdating(true);
    try {
      const result = await approvePromoter(promoter.uid, user.uid);
      if (!result.success) throw new Error(result.error);

      const updated = {
        ...promoter,
        reviewStatus: 'approved' as ReviewStatus,
        reviewedBy: user.uid,
        reviewedAt: Timestamp.now(),
      };
      setPromoter(updated);
      onUpdate?.(updated);
      toast.success('Profile approved');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to approve');
    } finally {
      setUpdating(false);
    }
  };

  const handleReject = async () => {
    if (!user?.uid) return;

    setUpdating(true);
    setShowRejectConfirm(false);
    try {
      const result = await rejectPromoter(promoter.uid, user.uid);
      if (!result.success) throw new Error(result.error);

      const updated = {
        ...promoter,
        reviewStatus: 'rejected' as ReviewStatus,
        status: 'inactive' as PromoterStatus,
        reviewedBy: user.uid,
        reviewedAt: Timestamp.now(),
      };
      setPromoter(updated);
      onUpdate?.(updated);
      toast.success('Profile rejected');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reject');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkNeedsReview = async () => {
    if (!user?.uid) return;

    setUpdating(true);
    try {
      const result = await markNeedsReview(promoter.uid, user.uid);
      if (!result.success) throw new Error(result.error);

      const updated = {
        ...promoter,
        reviewStatus: 'needs_review' as ReviewStatus,
        reviewedBy: user.uid,
        reviewedAt: Timestamp.now(),
      };
      setPromoter(updated);
      onUpdate?.(updated);
      toast.success('Marked as needs review');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const handleAddFlag = async () => {
    if (!newFlagField.trim()) return;

    setUpdating(true);
    try {
      const result = await addFieldFlagAction(promoter.uid, newFlagField.trim(), newFlagIssue, newFlagNote.trim() || undefined);
      if (!result.success) throw new Error(result.error);

      const newFlag: FieldFlag = {
        field: newFlagField.trim(),
        issue: newFlagIssue,
        note: newFlagNote.trim() || undefined,
        flaggedAt: Timestamp.now(),
      };

      const updated = {
        ...promoter,
        flags: [...(promoter.flags || []), newFlag],
      };
      setPromoter(updated);
      onUpdate?.(updated);

      setNewFlagField('');
      setNewFlagNote('');
      setShowAddFlag(false);
      toast.success('Flag added');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add flag');
    } finally {
      setUpdating(false);
    }
  };

  const handleRemoveFlag = async (flagIndex: number) => {
    setUpdating(true);
    try {
      const result = await removeFieldFlagAction(promoter.uid, flagIndex);
      if (!result.success) throw new Error(result.error);

      const newFlags = [...(promoter.flags || [])];
      newFlags.splice(flagIndex, 1);

      const updated = {
        ...promoter,
        flags: newFlags,
      };
      setPromoter(updated);
      onUpdate?.(updated);
      toast.success('Flag removed');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to remove flag');
    } finally {
      setUpdating(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !user?.uid) return;

    setUpdating(true);
    try {
      const result = await addAdminNoteAction(promoter.uid, newNote.trim(), user.email || user.uid);
      if (!result.success) throw new Error(result.error);

      const noteToAdd: AdminNote = {
        id: `note_${Date.now()}`,
        note: newNote.trim(),
        createdBy: user.email || user.uid,
        createdAt: Timestamp.now(),
      };

      const updated = {
        ...promoter,
        adminNotes: [...(promoter.adminNotes || []), noteToAdd],
      };
      setPromoter(updated);
      onUpdate?.(updated);

      setNewNote('');
      setShowAddNote(false);
      toast.success('Note added');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add note');
    } finally {
      setUpdating(false);
    }
  };

  const handleStatusChange = async (newStatus: PromoterStatus) => {
    setUpdating(true);
    try {
      const result = await updatePromoterStatus(promoter.uid, newStatus);
      if (!result.success) throw new Error(result.error);

      const updated = { ...promoter, status: newStatus };
      setPromoter(updated);
      onUpdate?.(updated);
      toast.success(`Status updated to ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const copyPublicLink = () => {
    const slug = promoter.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const link = `https://nalah.co.za/p/${slug}`;
    navigator.clipboard.writeText(link);
    toast.success('Profile link copied to clipboard');
  };

  if (!isOpen) return null;

  const getReviewBadgeClass = (status: ReviewStatus) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'needs_review': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusBadgeClass = (status: PromoterStatus) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Dialog */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
            <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
              {/* Profile Photo - Hidden on mobile */}
              <div className="hidden sm:block relative w-16 h-16 rounded-xl overflow-hidden ring-2 ring-gray-200 flex-shrink-0 bg-gray-200">
                {promoter.facePhotoUrl ? (
                  <Image
                    src={promoter.facePhotoUrl}
                    alt={promoter.fullName}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl font-bold">
                    {promoter.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h2 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">{promoter.fullName}</h2>
                <p className="text-xs sm:text-sm text-gray-500 truncate">{promoter.city} • {promoter.idNumber}</p>
                {typeof currentIndex === 'number' && typeof totalCount === 'number' && (
                  <p className="text-xs text-gray-400 mt-0.5 sm:mt-1">
                    {currentIndex + 1} of {totalCount}
                  </p>
                )}
              </div>

              {/* Keyboard Shortcuts Hint - Desktop only */}
              <div className="hidden xl:flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg border border-gray-200 flex-shrink-0">
                <p className="text-xs text-gray-600 leading-tight whitespace-nowrap">
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs font-mono font-semibold">A</kbd> Approve
                  <span className="mx-1.5 text-gray-400">·</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs font-mono font-semibold">F</kbd> Flag
                  <span className="mx-1.5 text-gray-400">·</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs font-mono font-semibold">R</kbd> Reject
                </p>
              </div>

              {/* Navigation */}
              <button
                onClick={onPrev}
                disabled={!onPrev}
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                title="Previous (←)"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                onClick={onNext}
                disabled={!onNext}
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                title="Next (→)"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors ml-2 sm:ml-4 flex-shrink-0"
              title="Close (ESC)"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-gray-50">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6">
              {/* Left Column - Profile Info */}
              <div className="space-y-4">
                {/* Status Cards */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Status & Review</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 font-medium w-16">Status:</span>
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${getStatusBadgeClass(promoter.status)}`}>
                        {promoter.status.charAt(0).toUpperCase() + promoter.status.slice(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 font-medium w-16">Review:</span>
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${getReviewBadgeClass(promoter.reviewStatus)}`}>
                        {promoter.reviewStatus === 'needs_review' 
                          ? 'Needs Review' 
                          : (promoter.reviewStatus || 'pending').charAt(0).toUpperCase() + (promoter.reviewStatus || 'pending').slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Completeness */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold text-gray-600">Profile Completeness</span>
                      <span className={`text-xs font-bold ${
                        (completeness || 0) >= 70 ? 'text-green-600' : 'text-orange-600'
                      }`}>{completeness || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-2.5 rounded-full transition-all ${
                          (completeness || 0) >= 90 ? 'bg-green-500' :
                          (completeness || 0) >= 70 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${completeness || 0}%` }}
                      />
                    </div>
                    {completeness < 70 && (
                      <p className="text-xs text-orange-600 mt-2 flex items-start gap-1">
                        <svg className="w-3 h-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Minimum 70% required for approval
                      </p>
                    )}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Contact</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-gray-500">Email:</span> <span className="ml-2 text-gray-900 font-medium">{promoter.email}</span></div>
                    <div><span className="text-gray-500">Phone:</span> <span className="ml-2 text-gray-900 font-medium">{promoter.phone}</span></div>
                    {promoter.altPhone && (
                      <div><span className="text-gray-500">Alt Phone:</span> <span className="ml-2 text-gray-900 font-medium">{promoter.altPhone}</span></div>
                    )}
                    <div><span className="text-gray-500">Address:</span> <span className="ml-2 text-gray-900 font-medium">{promoter.address}</span></div>
                  </div>
                </div>

                {/* Photos */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Photos</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Face Photo</p>
                      {promoter.facePhotoUrl ? (
                        <button
                          onClick={() => {
                            setLightboxIndex(0);
                            setLightboxOpen(true);
                          }}
                          className="relative w-full h-48 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-[#f2c94c] transition-all group"
                        >
                          <Image src={promoter.facePhotoUrl} alt="Face" fill className="object-cover group-hover:scale-105 transition-transform" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium">Click to view</span>
                          </div>
                        </button>
                      ) : (
                        <div className="w-full h-48 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-4xl font-bold">
                          {promoter.fullName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Body Photo</p>
                      {promoter.bodyPhotoUrl ? (
                        <button
                          onClick={() => {
                            setLightboxIndex(1);
                            setLightboxOpen(true);
                          }}
                          className="relative w-full h-48 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-[#f2c94c] transition-all group"
                        >
                          <Image src={promoter.bodyPhotoUrl} alt="Body" fill className="object-cover group-hover:scale-105 transition-transform" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium">Click to view</span>
                          </div>
                        </button>
                      ) : (
                        <div className="w-full h-48 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-sm">
                          No photo
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Gallery Photos */}
                  {promoter.galleryPhotos && promoter.galleryPhotos.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs text-gray-500 mb-2">Field Work Gallery ({promoter.galleryPhotos.length})</p>
                      <div className="grid grid-cols-4 gap-2">
                        {promoter.galleryPhotos.map((url, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              setLightboxIndex(2 + index);
                              setLightboxOpen(true);
                            }}
                            className="relative aspect-square rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-[#f2c94c] transition-all group"
                          >
                            <Image src={url} alt={`Gallery ${index + 1}`} fill className="object-cover group-hover:scale-105 transition-transform" />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column - Review Tools */}
              <div className="space-y-4">
                {/* Field Flags */}
                <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-orange-900 uppercase tracking-wide">Field Issues</h3>
                    <button
                      onClick={() => setShowAddFlag(!showAddFlag)}
                      className="text-xs px-3 py-1.5 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-all"
                    >
                      {showAddFlag ? 'Cancel' : 'Add Flag'}
                    </button>
                  </div>

                  {showAddFlag && (
                    <div className="mb-4 p-4 bg-white rounded-lg border-2 border-orange-300 space-y-3">
                      <input
                        type="text"
                        value={newFlagField}
                        onChange={(e) => setNewFlagField(e.target.value)}
                        placeholder="Field name (e.g., idPhoto)"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      />
                      <select
                        value={newFlagIssue}
                        onChange={(e) =>
                          setNewFlagIssue(
                            e.target.value as
                              | 'missing'
                              | 'unclear'
                              | 'suspicious'
                              | 'incomplete'
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      >
                        <option value="missing">Missing</option>
                        <option value="unclear">Unclear</option>
                        <option value="suspicious">Suspicious</option>
                        <option value="incomplete">Incomplete</option>
                      </select>
                      <textarea
                        value={newFlagNote}
                        onChange={(e) => setNewFlagNote(e.target.value)}
                        placeholder="Note (optional)"
                        rows={2}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg resize-none"
                      />
                      <button
                        onClick={handleAddFlag}
                        disabled={!newFlagField.trim() || updating}
                        className="w-full px-3 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 disabled:opacity-50"
                      >
                        Add Flag
                      </button>
                    </div>
                  )}

                  {promoter.flags && promoter.flags.length > 0 ? (
                    <div className="space-y-2">
                      {promoter.flags.map((flag, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-orange-200 flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm text-gray-900">{flag.field}</span>
                              <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-800 rounded-full">{flag.issue}</span>
                            </div>
                            {flag.note && <p className="text-xs text-gray-600 mt-1">{flag.note}</p>}
                          </div>
                          <button
                            onClick={() => handleRemoveFlag(idx)}
                            disabled={updating}
                            className="ml-2 text-red-600 hover:text-red-800 disabled:opacity-50"
                            title="Remove flag"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No flags</p>
                  )}
                </div>

                {/* Admin Notes */}
                <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-blue-900 uppercase tracking-wide">Admin Notes</h3>
                    <button
                      onClick={() => setShowAddNote(!showAddNote)}
                      className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all"
                    >
                      {showAddNote ? 'Cancel' : 'Add Note'}
                    </button>
                  </div>

                  {showAddNote && (
                    <div className="mb-4 p-4 bg-white rounded-lg border-2 border-blue-300 space-y-3">
                      <textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add an internal note..."
                        rows={3}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg resize-none"
                      />
                      <button
                        onClick={handleAddNote}
                        disabled={!newNote.trim() || updating}
                        className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                      >
                        Add Note
                      </button>
                    </div>
                  )}

                  {promoter.adminNotes && promoter.adminNotes.length > 0 ? (
                    <div className="space-y-2">
                      {promoter.adminNotes.map((note) => (
                        <div key={note.id} className="bg-white p-3 rounded-lg border border-blue-200">
                          <p className="text-sm text-gray-900">{note.note}</p>
                          <p className="text-xs text-gray-500 mt-1">By: {note.createdBy?.includes('@') ? note.createdBy : 'Admin'}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No notes</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer - Actions - Fully Responsive */}
          <div className="p-2 sm:p-4 lg:p-6 border-t border-gray-200 bg-white flex-shrink-0 space-y-2 sm:space-y-3">
            {/* Section 1: Review Decision (High Impact) */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5 sm:mb-2">
                Review Decision
              </label>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:gap-3">
                <button
                  onClick={handleApprove}
                  disabled={promoter.reviewStatus === 'approved' || updating}
                  className={`px-2 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1 sm:gap-2 ${
                    promoter.reviewStatus === 'approved'
                      ? 'bg-green-100 text-green-800 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg disabled:opacity-50'
                  }`}
                  title="Approve and activate (Keyboard: A)"
                >
                  {promoter.reviewStatus === 'approved' ? '✓' : 'Approve'}
                </button>

                <button
                  onClick={handleMarkNeedsReview}
                  disabled={promoter.reviewStatus === 'needs_review' || updating}
                  className={`px-2 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1 sm:gap-2 ${
                    promoter.reviewStatus === 'needs_review'
                      ? 'bg-orange-100 text-orange-800 cursor-not-allowed'
                      : 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-lg disabled:opacity-50'
                  }`}
                  title="Flag for follow-up (Keyboard: F)"
                >
                  {promoter.reviewStatus === 'needs_review' ? '⚠' : 'Flag'}
                </button>

                <button
                  onClick={() => setShowRejectConfirm(true)}
                  disabled={promoter.reviewStatus === 'rejected' || updating}
                  className={`px-2 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1 sm:gap-2 ${
                    promoter.reviewStatus === 'rejected'
                      ? 'bg-red-100 text-red-800 cursor-not-allowed'
                      : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg disabled:opacity-50'
                  }`}
                  title="Reject and deactivate (Keyboard: R)"
                >
                  {promoter.reviewStatus === 'rejected' ? '✗' : 'Reject'}
                </button>
              </div>
            </div>

            {/* Section 2: Utilities (Low Impact) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-1.5 sm:gap-2 lg:gap-3 pt-2 sm:pt-3 border-t border-gray-100">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-600 mb-1 sm:mb-1.5">
                  Account Status
                </label>
                <select
                  value={promoter.status}
                  onChange={(e) => handleStatusChange(e.target.value as PromoterStatus)}
                  disabled={updating || promoter.reviewStatus !== 'approved'}
                  className="w-full px-2 sm:px-3 lg:px-4 py-2 sm:py-2.5 text-xs sm:text-sm border border-gray-300 rounded-md sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] bg-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  title={promoter.reviewStatus !== 'approved' ? 'Only available after approval' : ''}
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <button
                onClick={copyPublicLink}
                className="w-full sm:w-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 text-xs sm:text-sm bg-gray-100 text-gray-700 border border-gray-300 rounded-md sm:rounded-lg font-medium hover:bg-gray-200 transition-all flex items-center justify-center gap-1.5 sm:gap-2"
                title="Copy profile link to clipboard"
              >
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Copy Link</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Reject Confirmation */}
      {showRejectConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25 }}
            className="bg-white rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Rejection</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to reject this promoter? This will set their status to inactive.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleReject}
                disabled={updating}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
              >
                Yes, Reject
              </button>
              <button
                onClick={() => setShowRejectConfirm(false)}
                className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Image Lightbox */}
      <ImageLightbox
        images={images}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(direction) => {
          if (direction === 'prev') {
            setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
          } else {
            setLightboxIndex((prev) => (prev + 1) % images.length);
          }
        }}
      />
        </>
      )}
    </AnimatePresence>
  );
}
