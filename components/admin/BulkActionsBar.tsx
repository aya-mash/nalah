'use client';

interface BulkActionsBarProps {
  selectedCount: number;
  onBulkApprove: () => void;
  onClearSelection: () => void;
  disabled?: boolean;
}

export default function BulkActionsBar({
  selectedCount,
  onBulkApprove,
  onClearSelection,
  disabled = false,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="bg-[#f2c94c] text-[#0b0b0b] p-3 sm:p-4 rounded-lg border border-[#e0b73d] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2 sm:gap-3">
        <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm sm:text-base font-medium">
          {selectedCount} promoter{selectedCount !== 1 ? 's' : ''} selected
        </span>
      </div>

      <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
        <button
          onClick={onClearSelection}
          disabled={disabled}
          className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm border border-[#0b0b0b] text-[#0b0b0b] rounded-lg font-medium hover:bg-[#e0b73d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear
        </button>
        <button
          onClick={onBulkApprove}
          disabled={disabled}
          className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm bg-[#0b0b0b] text-white rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Approve Selected
        </button>
      </div>
    </div>
  );
}
