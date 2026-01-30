'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Copy, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  flexRender,
} from '@tanstack/react-table';
import { computeCompletenessScore } from '@/lib/firebase/firestore';
import type { Promoter, PromoterStatus, ReviewStatus } from '@/lib/firebase/firestore';

interface PromoterTableProps {
  promoters: Promoter[];
  onSelectPromoter: (promoter: Promoter) => void;
  selectedIds: Set<string>;
  onToggleSelect: (uid: string) => void;
  onToggleSelectAll: () => void;
}

const getStatusBadgeClass = (status: PromoterStatus) => {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'inactive': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getReviewBadgeClass = (status: ReviewStatus) => {
  switch (status) {
    case 'approved': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'needs_review': return 'bg-orange-100 text-orange-800';
    case 'rejected': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default function PromoterTable({
  promoters,
  onSelectPromoter,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: PromoterTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyProfileLink = (promoter: Promoter) => {
    const slug = promoter.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const profileUrl = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(profileUrl);
    setCopiedId(promoter.uid);
    toast.success('Profile link copied');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const columns = useMemo<ColumnDef<Promoter>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllRowsSelected()}
            onChange={onToggleSelectAll}
            className="w-4 h-4 rounded border-gray-300 text-[#f2c94c] focus:ring-[#f2c94c]"
            aria-label="Select all promoters"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={selectedIds.has(row.original.uid)}
            onChange={() => onToggleSelect(row.original.uid)}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 rounded border-gray-300 text-[#f2c94c] focus:ring-[#f2c94c]"
            aria-label={`Select ${row.original.fullName}`}
          />
        ),
        size: 40,
      },
      {
        accessorKey: 'fullName',
        header: 'Name',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-200">
              {row.original.facePhotoUrl ? (
                <Image 
                  src={row.original.facePhotoUrl} 
                  alt={row.original.fullName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm font-semibold">
                  {row.original.fullName?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <div className="font-medium text-gray-900">{row.original.fullName}</div>
              <div className="text-sm text-gray-500">{row.original.email}</div>
            </div>
          </div>
        ),
        enableSorting: true,
      },
      {
        accessorKey: 'city',
        header: 'City',
        cell: ({ row }) => (
          <span className="text-gray-900">{row.original.city}</span>
        ),
        enableSorting: true,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(row.original.status)}`}>
            {row.original.status?.charAt(0).toUpperCase() + row.original.status?.slice(1)}
          </span>
        ),
        enableSorting: true,
      },
      {
        accessorKey: 'reviewStatus',
        header: 'Review',
        cell: ({ row }) => {
          const status = row.original.reviewStatus || 'pending';
          const displayStatus = status === 'needs_review' 
            ? 'Needs Review' 
            : status.charAt(0).toUpperCase() + status.slice(1);
          const flagCount = row.original.flags?.length || 0;
          
          return (
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getReviewBadgeClass(status)}`}>
                {displayStatus}
              </span>
              {flagCount > 0 && (
                <span className="text-red-600 font-bold" title={`${flagCount} flags`}>
                  ⚠ {flagCount}
                </span>
              )}
            </div>
          );
        },
        enableSorting: true,
      },
      {
        id: 'completeness',
        header: 'Completeness',
        accessorFn: (row) => computeCompletenessScore(row),
        cell: ({ row }) => {
          const score = computeCompletenessScore(row.original);
          const safeScore = typeof score === 'number' && !isNaN(score) ? score : 0;
          return (
            <div className="flex items-center gap-2">
              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${safeScore >= 80 ? 'bg-green-500' : safeScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${safeScore}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-700">{safeScore}%</span>
            </div>
          );
        },
        enableSorting: true,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const isCopied = copiedId === row.original.uid;
          
          return (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectPromoter(row.original)}
                className="px-3 py-1.5 bg-[#f2c94c] text-[#0b0b0b] rounded-lg text-sm font-medium hover:bg-[#e0b73d] transition-colors"
              >
                View
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  copyProfileLink(row.original);
                }}
                className="p-1.5 text-gray-600 hover:text-[#f2c94c] hover:bg-gray-100 rounded transition-colors"
                title="Copy profile link"
              >
                {isCopied ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          );
        },
        size: 140,
      },
    ],
    [selectedIds, onToggleSelect, onToggleSelectAll, onSelectPromoter, copiedId]
  );

  const table = useReactTable({
    data: promoters,
    columns,
    state: {
      sorting,
      columnFilters,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 25,
      },
    },
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Mobile Card View - Hidden on Desktop */}
      <div className="block lg:hidden space-y-3">
        {table.getRowModel().rows.map(row => {
          const promoter = row.original;
          const score = computeCompletenessScore(promoter);
          const safeScore = typeof score === 'number' && !isNaN(score) ? score : 0;
          const flagCount = promoter.flags?.length || 0;
          const isCopied = copiedId === promoter.uid;
          const reviewStatus = promoter.reviewStatus || 'pending';
          const displayReviewStatus = reviewStatus === 'needs_review' 
            ? 'Needs Review' 
            : reviewStatus.charAt(0).toUpperCase() + reviewStatus.slice(1);

          return (
            <div
              key={row.id}
              onClick={() => onSelectPromoter(promoter)}
              className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              {/* Header with Checkbox and Photo */}
              <div className="flex items-start gap-3 mb-3">
                <input
                  type="checkbox"
                  checked={selectedIds.has(promoter.uid)}
                  onChange={(e) => {
                    e.stopPropagation();
                    onToggleSelect(promoter.uid);
                  }}
                  className="mt-1 w-4 h-4 rounded border-gray-300 text-[#f2c94c] focus:ring-[#f2c94c]"
                  aria-label={`Select ${promoter.fullName}`}
                />
                <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gray-200">
                  {promoter.facePhotoUrl ? (
                    <Image 
                      src={promoter.facePhotoUrl} 
                      alt={promoter.fullName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500 text-lg font-semibold">
                      {promoter.fullName?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{promoter.fullName}</h3>
                  <p className="text-sm text-gray-500 truncate">{promoter.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{promoter.city}</p>
                </div>
              </div>

              {/* Status Badges */}
              <div className="flex flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-gray-500 font-medium">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(promoter.status)}`}>
                    {promoter.status?.charAt(0).toUpperCase() + promoter.status?.slice(1)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-gray-500 font-medium">Review:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getReviewBadgeClass(reviewStatus)}`}>
                    {displayReviewStatus}
                  </span>
                </div>
                {flagCount > 0 && (
                  <span className="px-2 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold">
                    ⚠ {flagCount} {flagCount === 1 ? 'flag' : 'flags'}
                  </span>
                )}
              </div>

              {/* Completeness */}
              <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-gray-600">Completeness</span>
                  <span className="text-sm font-semibold text-gray-900">{safeScore}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${safeScore >= 80 ? 'bg-green-500' : safeScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${safeScore}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPromoter(promoter);
                  }}
                  className="flex-1 px-3 py-2 bg-[#f2c94c] text-[#0b0b0b] rounded-lg text-sm font-medium hover:bg-[#e0b73d] transition-colors"
                >
                  View Details
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyProfileLink(promoter);
                  }}
                  className="px-3 py-2 text-gray-600 hover:text-[#f2c94c] hover:bg-gray-100 rounded-lg transition-colors"
                  title="Copy profile link"
                >
                  {isCopied ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}

        {table.getRowModel().rows.length === 0 && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-gray-200">
            No promoters found
          </div>
        )}
      </div>

      {/* Desktop Table View - Hidden on Mobile */}
      <div className="hidden lg:block overflow-x-auto bg-white rounded-lg border border-gray-200 shadow-sm">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        className={header.column.getCanSort() ? 'cursor-pointer select-none flex items-center gap-2' : ''}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <span className="text-gray-400">
                            {{
                              asc: '↑',
                              desc: '↓',
                            }[header.column.getIsSorted() as string] ?? '↕'}
                          </span>
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {table.getRowModel().rows.map(row => (
              <tr
                key={row.id}
                onClick={() => onSelectPromoter(row.original)}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {table.getRowModel().rows.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No promoters found
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-sm text-gray-700">
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
          {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length)} of{' '}
          {table.getFilteredRowModel().rows.length} results
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
