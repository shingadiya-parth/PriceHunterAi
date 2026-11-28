import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../../context/DashboardContext';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto rounded-lg border border-[#1E2E4A] bg-[#121D30] px-4 py-3 text-sm text-[#F8FAFC] shadow-xl flex items-center gap-3"
      role="status"
      aria-live="polite"
    >
      {toast.tone === 'success' ? (
        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
      ) : (
        <Info className="h-4 w-4 text-[#3B82F6] shrink-0" />
      )}
      <span className="text-xs font-medium leading-snug">{toast.title}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-auto p-1 text-[#94A3B8] hover:text-[#F8FAFC] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
