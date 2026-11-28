import React from 'react';
import {
  Activity,
  CandlestickChart,
  CreditCard,
  Globe,
  LayoutDashboard,
  Layers,
  Settings,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { PageId } from '../../types/domain';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'strategies', label: 'Strategies', icon: Layers },
  { id: 'signals', label: 'Signals', icon: Activity },
  { id: 'markets', label: 'Markets', icon: Globe },
];

const OPERATIONS_NAV: NavItem[] = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'memberships', label: 'Memberships', icon: CreditCard },
  { id: 'affiliates', label: 'Affiliates', icon: Share2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ activePage, onNavigate, mobileOpen, onCloseMobile }: SidebarProps) {
  const handleSelect = (id: PageId) => {
    onNavigate(id);
    onCloseMobile();
  };

  const renderGroup = (heading: string, items: NavItem[]) => (
    <div className="space-y-1">
      <div className="px-3 pb-1.5 text-xs font-medium text-[#94A3B8]">{heading}</div>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
              isActive
                ? 'bg-[#3B82F6]/15 text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#17253D]/70'
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#3B82F6]' : 'text-[#64748B]'}`}
            />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0E1729] border-r border-[#1E2E4A]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#1E2E4A] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B82F6] text-[#F8FAFC] shrink-0">
            <CandlestickChart className="h-4 w-4" />
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap">
            PRICE HUNTER AI
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 -mr-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Primary navigation">
        {renderGroup('Analysis Desk', PRIMARY_NAV)}
        {renderGroup('Platform Operations', OPERATIONS_NAV)}
      </nav>

      {/* Transparent Stage 1 disclosure */}
      <div className="p-4 border-t border-[#1E2E4A] text-xs text-[#94A3B8] space-y-1">
        <div className="font-medium text-[#F8FAFC]">Stage 1 Prototype</div>
        <p className="leading-relaxed text-[#94A3B8]">
          Local demo dataset only. Workers, D1, Telegram, and live market feeds are not connected.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#050A14]/75 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
