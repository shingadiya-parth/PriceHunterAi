import React from 'react';
import { Menu, RotateCcw } from 'lucide-react';
import { PageId } from '../../types/domain';

const PAGE_LABELS: Record<PageId, string> = {
  overview: 'Overview Dashboard',
  strategies: 'Trading Strategies',
  signals: 'Signal Management',
  users: 'User Management',
  markets: 'Market Management',
  memberships: 'Membership Management',
  affiliates: 'Affiliate Management',
  settings: 'Platform Settings',
};

interface TopBarProps {
  activePage: PageId;
  onOpenMobileMenu: () => void;
  onResetDemo: () => void;
}

export function TopBar({ activePage, onOpenMobileMenu, onResetDemo }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#1E2E4A] bg-[#0B1220]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E2E4A] bg-[#121D30] text-[#F8FAFC] hover:bg-[#17253D] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#94A3B8] whitespace-nowrap">Admin</span>
          <span className="hidden sm:inline text-[#475569]" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base font-semibold text-[#F8FAFC] truncate">
            {PAGE_LABELS[activePage]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="hidden md:inline text-xs text-[#94A3B8] whitespace-nowrap">
          Demo Data · Offline Prototype
        </span>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#17253D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#94A3B8]" />
          <span>Reset Demo</span>
        </button>
      </div>
    </header>
  );
}
