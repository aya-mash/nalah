'use client';

import type { PromoterStatus, ReviewStatus } from '@/lib/firebase/firestore';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: PromoterStatus | 'all';
  onStatusFilterChange: (status: PromoterStatus | 'all') => void;
  reviewFilter: ReviewStatus | 'all';
  onReviewFilterChange: (review: ReviewStatus | 'all') => void;
}

export default function FilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  reviewFilter,
  onReviewFilterChange,
}: FilterBarProps) {
  return (
    <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg border border-gray-200 shadow-sm">
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <label htmlFor="search" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
            Search
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, city, or ID..."
              className="block w-full pl-9 sm:pl-10 pr-3 py-2 sm:py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-40 lg:w-48">
          <label htmlFor="status-filter" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
            Account Status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as PromoterStatus | 'all')}
            className="block w-full px-3 py-2 sm:py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Review Filter */}
        <div className="w-full sm:w-40 lg:w-48">
          <label htmlFor="review-filter" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
            Review Status
          </label>
          <select
            id="review-filter"
            value={reviewFilter}
            onChange={(e) => onReviewFilterChange(e.target.value as ReviewStatus | 'all')}
            className="block w-full px-3 py-2 sm:py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent bg-white"
          >
            <option value="all">All Reviews</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="needs_review">Needs Review</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>
    </div>
  );
}
