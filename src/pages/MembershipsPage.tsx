import React, { useMemo, useState } from 'react';
import { Info, Pencil, Search } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { MembershipRecord, SubscriptionStatus, UserTier } from '../types/domain';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function MembershipsPage() {
  const { state, updateMembership } = useDashboard();
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'All' | UserTier>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | SubscriptionStatus>('All');
  const [editing, setEditing] = useState<MembershipRecord | null>(null);

  const filteredMemberships = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.memberships.filter((m) => {
      if (planFilter !== 'All' && m.plan !== planFilter) return false;
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (
        q &&
        !m.id.toLowerCase().includes(q) &&
        !m.userId.toLowerCase().includes(q) &&
        !m.telegramUsername.toLowerCase().includes(q) &&
        !m.displayName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.memberships, search, planFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      free: state.memberships.filter((m) => m.plan === 'Free').length,
      premium: state.memberships.filter((m) => m.plan === 'Premium').length,
      expiringSoon: state.memberships.filter((m) => m.status === 'Expiring Soon').length,
      expiredOrCancelled: state.memberships.filter(
        (m) => m.status === 'Expired' || m.status === 'Cancelled'
      ).length,
    }),
    [state.memberships]
  );

  const extendDays = (days: number) => {
    if (!editing) return;
    const base = editing.expiryDate ? new Date(editing.expiryDate) : new Date();
    const nextDate = new Date(base.getTime() + days * 86400000).toISOString().slice(0, 10);
    setEditing({
      ...editing,
      plan: 'Premium',
      status: 'Active',
      expiryDate: nextDate,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateMembership(editing.id, {
      plan: editing.plan,
      status: editing.status,
      expiryDate: editing.plan === 'Free' ? null : editing.expiryDate,
    });
    setEditing(null);
  };

  const statusTone = (status: SubscriptionStatus) => {
    if (status === 'Active') return 'text-[#16A34A]';
    if (status === 'Expiring Soon') return 'text-[#3B82F6]';
    return 'text-[#EF4444]';
  };

  return (
    <div className="space-y-6">
      {/* Plan Definitions Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Free Membership
              </h2>
              <span className="font-mono text-sm text-[#94A3B8] tabular-nums">
                {counts.free} demo users
              </span>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Entry access tier for traders evaluating PRICE HUNTER AI signal structure.
            </p>
            <div className="mt-4 pt-4 border-t border-[#1E2E4A] space-y-2 text-xs text-[#CBD5E1]">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Strategies Included</span>
                <span className="font-mono text-[#F8FAFC]">SOLARI, LUMINA (2 of 6)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Markets</span>
                <span>Major Forex Pairs Only</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Daily Signal Quota</span>
                <span className="font-mono tabular-nums">Up to 5 / day</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Expiry</span>
                <span>No expiration</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#3B82F6]/40 bg-[#121D30] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Premium Membership
              </h2>
              <span className="font-mono text-sm text-[#3B82F6] tabular-nums">
                {counts.premium} demo users
              </span>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Full analysis access across all six strategies, Forex & OTC coverage, and indicator
              breakdowns.
            </p>
            <div className="mt-4 pt-4 border-t border-[#1E2E4A] space-y-2 text-xs text-[#CBD5E1]">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Strategies Included</span>
                <span className="font-mono text-[#F8FAFC]">All 6 Engines</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Markets</span>
                <span>Forex + OTC Extended Desk</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Daily Signal Quota</span>
                <span className="font-mono tabular-nums">Unlimited</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Payment Processing</span>
                <span className="text-[#94A3B8]">Not Connected (Stage 1)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Billing Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#1E2E4A] bg-[#121D30] px-5 py-3 text-xs text-[#94A3B8]">
        <Info className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
        <span>
          Subscription statuses and expiry dates below are local demo records. Updating a user&apos;s
          membership plan synchronizes immediately with User Management and Overview metrics.
        </span>
      </div>

      {/* Filters Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subscription ID, user ID, or @telegram..."
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#121D30] pl-9 pr-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1 self-start sm:self-auto">
            {(['All', 'Free', 'Premium'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlanFilter(p)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  planFilter === p
                    ? 'bg-[#3B82F6] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | SubscriptionStatus)}
            aria-label="Filter by subscription status"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none self-start sm:self-auto"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="text-xs text-[#94A3B8] font-mono tabular-nums whitespace-nowrap">
          {counts.expiringSoon} expiring soon · {counts.expiredOrCancelled} lapsed
        </div>
      </section>

      {/* Memberships Table */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] overflow-hidden">
        {filteredMemberships.length === 0 ? (
          <EmptyState
            title="No membership records match your filters"
            description="Reset the plan or status filters to view all demo subscription entries."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setPlanFilter('All');
              setStatusFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0E1729] text-xs font-medium text-[#94A3B8]">
                  <th className="py-3 px-4 whitespace-nowrap">Subscription ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Member</th>
                  <th className="py-3 px-4 whitespace-nowrap">Plan</th>
                  <th className="py-3 px-4 whitespace-nowrap">Subscription Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Start Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Expiry Date</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2E4A] text-xs">
                {filteredMemberships.map((mem) => (
                  <tr key={mem.id} className="hover:bg-[#17253D]/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {mem.id}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono text-[#F8FAFC]">{mem.telegramUsername}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {mem.displayName} · {mem.userId}
                      </div>
                    </td>
                    <td
                      className={`py-3 px-4 font-medium whitespace-nowrap ${
                        mem.plan === 'Premium' ? 'text-[#3B82F6]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {mem.plan}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${statusTone(mem.status)}`}>
                      {mem.status}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {mem.startDate}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#F8FAFC] tabular-nums whitespace-nowrap">
                      {mem.expiryDate ?? '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...mem })}
                        className="inline-flex items-center gap-1.5 text-[#3B82F6] hover:text-[#60A5FA] font-medium"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Membership Modal */}
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Manage ${editing.telegramUsername}` : 'Manage Membership'}
        subtitle={editing ? `${editing.id} · ${editing.userId} · Manual Demo Record` : undefined}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Plan</label>
                <select
                  value={editing.plan}
                  onChange={(e) => {
                    const nextPlan = e.target.value as UserTier;
                    setEditing({
                      ...editing,
                      plan: nextPlan,
                      expiryDate:
                        nextPlan === 'Premium'
                          ? editing.expiryDate ??
                            new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
                          : null,
                    });
                  }}
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Free">Free Membership</option>
                  <option value="Premium">Premium Membership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Subscription Status
                </label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as SubscriptionStatus })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Expiring Soon">Expiring Soon</option>
                  <option value="Expired">Expired</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {editing.plan === 'Premium' && (
              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Premium Expiry Date
                </label>
                <input
                  type="date"
                  required
                  value={editing.expiryDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, expiryDate: e.target.value })}
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-[#94A3B8]">Quick extend:</span>
                  {[30, 90, 365].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => extendDays(d)}
                      className="rounded-md border border-[#1E2E4A] bg-[#0B1220] px-2.5 py-1 text-xs font-mono text-[#3B82F6] hover:bg-[#17253D]"
                    >
                      +{d}d
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#1E2E4A] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB]"
              >
                Save Membership
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
