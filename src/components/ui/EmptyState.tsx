import React from 'react';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E2E4A] bg-[#0B1220] text-[#94A3B8] mb-3">
        <SearchX className="h-5 w-5" />
      </div>
      <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#94A3B8] leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
