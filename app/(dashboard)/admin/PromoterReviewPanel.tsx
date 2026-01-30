'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { Promoter, FieldFlag } from '@/lib/firebase/firestore';

interface PromoterReviewPanelProps {
  promoter: Promoter;
  completeness: number;
  updating: boolean;
  onApprove: () => void;
  onMarkNeedsReview: () => void;
  onReject: () => void;
  onAddFlag: (field: string, issue: 'missing' | 'unclear' | 'suspicious' | 'incomplete', note?: string) => void;
  onRemoveFlag: (index: number) => void;
  onAddNote: (note: string) => void;
  onStatusChange: (status: 'pending' | 'active' | 'inactive') => void;
  onCopyLink: () => void;
}

export default function PromoterReviewPanel({
  promoter,
  completeness,
  updating,
  onApprove,
  onMarkNeedsReview,
  onReject,
  onAddFlag,
  onRemoveFlag,
  onAddNote,
  onStatusChange,
  onCopyLink,
}: PromoterReviewPanelProps) {
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showAddFlag, setShowAddFlag] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [newFlagField, setNewFlagField] = useState('');
  const [newFlagIssue, setNewFlagIssue] = useState<'missing' | 'unclear' | 'suspicious' | 'incomplete'>('unclear');
  const [newFlagNote, setNewFlagNote] = useState('');
  const [newNote, setNewNote] = useState('');

  const reviewStatusColor = {
    pending: 'bg-blue-100 text-blue-800',
    needs_review: 'bg-orange-100 text-orange-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };

  const reviewStatusLabel = {
    pending: 'Pending Review',
    needs_review: 'Needs Updates',
    approved: 'Approved',
    rejected: 'Not Approved',
  };

  const handleAddFlag = () => {
    if (newFlagField.trim()) {
      onAddFlag(newFlagField, newFlagIssue, newFlagNote.trim() || undefined);
      setNewFlagField('');
      setNewFlagNote('');
      setShowAddFlag(false);
    }
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      onAddNote(newNote.trim());
      setNewNote('');
      setShowAddNote(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] overflow-hidden max-h-[calc(100vh-8rem)] overflow-y-auto">
      {/* Header */}
      <div className="p-6 border-b border-[#e5e7eb]">
        <h3 className="text-2xl font-bold text-[#0b0b0b] mb-3">{promoter.fullName}</h3>
        <div className="flex gap-2 mb-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            promoter.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            promoter.status === 'active' ? 'bg-green-100 text-green-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {promoter.status.charAt(0).toUpperCase() + promoter.status.slice(1)}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${reviewStatusColor[promoter.reviewStatus]}`}>
            {reviewStatusLabel[promoter.reviewStatus]}
          </span>
        </div>
        
        {/* Completeness Score */}
        <div className="mb-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-[#6b7280]">Profile Completeness</span>
            <span className="text-sm font-bold text-[#0b0b0b]">{completeness}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all ${
                completeness >= 80 ? 'bg-green-500' : 
                completeness >= 60 ? 'bg-yellow-500' : 
                'bg-red-500'
              }`}
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>
      </div>

      {/* Profile Data */}
      <div className="p-6 space-y-4 border-b border-[#e5e7eb]">
        <div>
          <label className="block text-sm font-medium text-[#6b7280] mb-1">ID Number</label>
          <p className="text-[#0b0b0b]">{promoter.idNumber}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#6b7280] mb-1">City</label>
            <p className="text-[#0b0b0b]">{promoter.city}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6b7280] mb-1">Email</label>
            <p className="text-[#0b0b0b] text-sm">{promoter.email}</p>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-[#6b7280] mb-1">Address</label>
          <p className="text-[#0b0b0b]">{promoter.address}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#6b7280] mb-1">Phone</label>
            <p className="text-[#0b0b0b]">{promoter.phone}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6b7280] mb-1">Alt. Phone</label>
            <p className="text-[#0b0b0b]">{promoter.altPhone}</p>
          </div>
        </div>
      </div>

      {/* Photos */}
      <div className="p-6 border-b border-[#e5e7eb]">
        <label className="block text-sm font-medium text-[#6b7280] mb-3">Photos</label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-[#6b7280] mb-2">Face Photo</p>
            <div className="relative w-full h-48 rounded-lg overflow-hidden">
              <Image 
                src={promoter.facePhotoUrl} 
                alt="Face" 
                fill
                className="object-cover"
              />
            </div>
          </div>
          
          <div>
            <p className="text-xs text-[#6b7280] mb-2">Body Photo</p>
            <div className="relative w-full h-48 rounded-lg overflow-hidden">
              <Image 
                src={promoter.bodyPhotoUrl} 
                alt="Body" 
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Field Flags */}
      <div className="p-6 border-b border-[#e5e7eb]">
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-[#6b7280]">Field Flags</label>
          <button
            onClick={() => setShowAddFlag(!showAddFlag)}
            className="text-xs px-3 py-1 bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors"
          >
            {showAddFlag ? 'Cancel' : '+ Add Flag'}
          </button>
        </div>

        {showAddFlag && (
          <div className="mb-4 p-4 bg-orange-50 rounded-lg space-y-3">
            <input
              type="text"
              placeholder="Field name (e.g., 'Face Photo')"
              value={newFlagField}
              onChange={(e) => setNewFlagField(e.target.value)}
              className="w-full px-3 py-2 border border-orange-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <select
              value={newFlagIssue}
              onChange={(e) => setNewFlagIssue(e.target.value as 'missing' | 'unclear' | 'suspicious' | 'incomplete')}
              className="w-full px-3 py-2 border border-orange-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="unclear">Unclear</option>
              <option value="missing">Missing</option>
              <option value="incomplete">Incomplete</option>
              <option value="suspicious">Suspicious</option>
            </select>
            <textarea
              placeholder="Note (optional)"
              value={newFlagNote}
              onChange={(e) => setNewFlagNote(e.target.value)}
              className="w-full px-3 py-2 border border-orange-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400"
              rows={2}
            />
            <button
              onClick={handleAddFlag}
              disabled={!newFlagField.trim()}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Flag
            </button>
          </div>
        )}

        {promoter.flags && promoter.flags.length > 0 ? (
          <div className="space-y-2">
            {promoter.flags.map((flag: FieldFlag, index: number) => (
              <div key={index} className="flex items-start justify-between p-3 bg-orange-50 rounded border border-orange-200">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm text-[#0b0b0b]">{flag.field}</span>
                    <span className="text-xs px-2 py-0.5 bg-orange-200 text-orange-800 rounded">{flag.issue}</span>
                  </div>
                  {flag.note && <p className="text-xs text-[#6b7280]">{flag.note}</p>}
                </div>
                <button
                  onClick={() => onRemoveFlag(index)}
                  className="text-orange-600 hover:text-orange-800 ml-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#6b7280] italic">No flags set</p>
        )}
      </div>

      {/* Admin Notes */}
      <div className="p-6 border-b border-[#e5e7eb]">
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-[#6b7280]">Internal Notes</label>
          <button
            onClick={() => setShowAddNote(!showAddNote)}
            className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            {showAddNote ? 'Cancel' : '+ Add Note'}
          </button>
        </div>

        {showAddNote && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
            <textarea
              placeholder="Internal admin note (not visible to promoter)"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
              rows={3}
            />
            <button
              onClick={handleAddNote}
              disabled={!newNote.trim()}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Note
            </button>
          </div>
        )}

        {promoter.adminNotes && promoter.adminNotes.length > 0 ? (
          <div className="space-y-2">
            {promoter.adminNotes.map((note) => (
              <div key={note.id} className="p-3 bg-gray-50 rounded border border-gray-200">
                <p className="text-sm text-[#0b0b0b] mb-2">{note.note}</p>
                <p className="text-xs text-[#6b7280]">
                  {note.createdAt && new Date(note.createdAt.seconds * 1000).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#6b7280] italic">No notes yet</p>
        )}
      </div>

      {/* Actions - Consolidated */}
      <div className="p-6 space-y-3">
        <label className="block text-sm font-medium text-[#6b7280] mb-2">Quick Actions</label>
        
        {/* Review Actions */}
        <div className="space-y-2">
          <button
            onClick={onApprove}
            disabled={promoter.reviewStatus === 'approved' || updating}
            className={`w-full px-4 py-2.5 rounded-lg font-medium transition-all text-left flex items-center gap-2 ${
              promoter.reviewStatus === 'approved'
                ? 'bg-green-100 text-green-800 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-md'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {promoter.reviewStatus === 'approved' ? 'Already Approved' : 'Approve Profile'}
          </button>
          
          <button
            onClick={onMarkNeedsReview}
            disabled={promoter.reviewStatus === 'needs_review' || updating}
            className={`w-full px-4 py-2.5 rounded-lg font-medium transition-all text-left flex items-center gap-2 ${
              promoter.reviewStatus === 'needs_review'
                ? 'bg-orange-100 text-orange-800 cursor-not-allowed'
                : 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-md'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {promoter.reviewStatus === 'needs_review' ? 'Already Flagged' : 'Request Updates'}
          </button>

          {!showRejectConfirm ? (
            <button
              onClick={() => setShowRejectConfirm(true)}
              disabled={promoter.reviewStatus === 'rejected' || updating}
              className={`w-full px-4 py-2.5 rounded-lg font-medium transition-all text-left flex items-center gap-2 ${
                promoter.reviewStatus === 'rejected'
                  ? 'bg-red-100 text-red-800 cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-md'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {promoter.reviewStatus === 'rejected' ? 'Already Rejected' : 'Reject Profile'}
            </button>
          ) : (
            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-800 mb-2 font-medium">Confirm rejection?</p>
              <div className="flex gap-2">
                <button
                  onClick={onReject}
                  disabled={updating}
                  className="flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-700"
                >
                  Yes, Reject
                </button>
                <button
                  onClick={() => setShowRejectConfirm(false)}
                  className="flex-1 px-3 py-2 bg-gray-200 text-gray-800 text-sm rounded-lg font-medium hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Status Controls - Compact */}
        <div className="pt-3 border-t border-gray-200">
          <label className="block text-xs font-medium text-[#6b7280] mb-2">Status</label>
          <select
            value={promoter.status}
            onChange={(e) => onStatusChange(e.target.value as 'pending' | 'active' | 'inactive')}
            disabled={updating}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] bg-white font-medium"
          >
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        
        {/* Copy Link */}
        <button
          onClick={onCopyLink}
          className="w-full px-4 py-2.5 bg-[#f2c94c] text-[#0b0b0b] rounded-lg font-medium hover:bg-[#e0b73d] transition-all hover:shadow-md flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Copy Profile Link
        </button>
      </div>
    </div>
  );
}
