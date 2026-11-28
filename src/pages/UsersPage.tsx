import React, { useMemo, useState } from 'react';
import { Pencil, Search, UserPlus } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { AccountStatus, UserRecord, UserTier } from '../types/domain';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function UsersPage() {
  const { state, addUser, updateUser } = useDashboard();
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'All' | UserTier>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AccountStatus>('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTelegram, setNewTelegram] = useState('');
  const [newTier, setNewTier] = useState<UserTier>('Free');
  const [newStatus, setNewStatus] = useState<AccountStatus>('Active');
  const [newRefCode, setNewRefCode] = useState('');

  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.users.filter((u) => {
      if (tierFilter !== 'All' && u.tier !== tierFilter) return false;
      if (statusFilter !== 'All' && u.accountStatus !== statusFilter) return false;
      if (
        q &&
        !u.id.toLowerCase().includes(q) &&
        !u.telegramUsername.toLowerCase().includes(q) &&
        !u.displayName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.users, search, tierFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      total: state.users.length,
      free: state.users.filter((u) => u.tier === 'Free').length,
      premium: state.users.filter((u) => u.tier === 'Premium').length,
      active: state.users.filter((u) => u.accountStatus === 'Active').length,
      suspended: state.users.filter((u) => u.accountStatus === 'Suspended').length,
    }),
    [state.users]
  );

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newTelegram.trim()) return;
    addUser({
      displayName: newName.trim(),
      telegramUsername: newTelegram.trim(),
      tier: newTier,
      accountStatus: newStatus,
      referredByCode: newRefCode.trim() || undefined,
    });
    setCreateOpen(false);
    setNewName('');
    setNewTelegram('');
    setNewTier('Free');
    setNewStatus('Active');
    setNewRefCode('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    updateUser(editingUser.id, {
      displayName: editingUser.displayName,
      telegramUsername: editingUser.telegramUsername,
      tier: editingUser.tier,
      accountStatus: editingUser.accountStatus,
    });
    setEditingUser(null);
  };

  const statusTone = (status: AccountStatus) => {
    if (status === 'Active') return 'text-[#16A34A]';
    if (status === 'Suspended') return 'text-[#EF4444]';
    return 'text-[#3B82F6]';
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#1E2E4A] bg-[#121D30] divide-y lg:divide-y-0 lg:divide-x divide-[#1E2E4A]">
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Total Users (Demo)</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {counts.total}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Free Tier</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {counts.free}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Premium Tier</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#3B82F6] tabular-nums">
            {counts.premium}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Active / Suspended</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            <span className="text-[#16A34A]">{counts.active}</span>
            <span className="text-[#475569] mx-1.5">/</span>
            <span className="text-[#EF4444]">{counts.suspended}</span>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user ID, @telegram handle, or name..."
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#121D30] pl-9 pr-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1 self-start sm:self-auto">
            {(['All', 'Free', 'Premium'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  tierFilter === tier
                    ? 'bg-[#3B82F6] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | AccountStatus)}
            aria-label="Filter by account status"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none self-start sm:self-auto"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Add Demo User</span>
        </button>
      </section>

      {/* Users Table */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] overflow-hidden">
        {filteredUsers.length === 0 ? (
          <EmptyState
            title="No users match your search"
            description="Reset the search or tier filter to view all demo Telegram accounts."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setTierFilter('All');
              setStatusFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0E1729] text-xs font-medium text-[#94A3B8]">
                  <th className="py-3 px-4 whitespace-nowrap">User ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Telegram Username</th>
                  <th className="py-3 px-4 whitespace-nowrap">Name</th>
                  <th className="py-3 px-4 whitespace-nowrap">Membership</th>
                  <th className="py-3 px-4 whitespace-nowrap">Registration Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Account Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2E4A] text-xs">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-[#17253D]/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {user.id}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#F8FAFC] whitespace-nowrap">
                      {user.telegramUsername}
                    </td>
                    <td className="py-3 px-4 text-[#CBD5E1] whitespace-nowrap">
                      <div>{user.displayName}</div>
                      {user.referredByCode && (
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Ref: {user.referredByCode}
                        </div>
                      )}
                    </td>
                    <td
                      className={`py-3 px-4 font-medium whitespace-nowrap ${
                        user.tier === 'Premium' ? 'text-[#3B82F6]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {user.tier}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {user.registrationDate}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${statusTone(user.accountStatus)}`}>
                      {user.accountStatus}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...user })}
                        className="inline-flex items-center gap-1.5 text-[#3B82F6] hover:text-[#60A5FA] font-medium"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add Demo User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Demo User"
        subtitle="Adds a local demo user record and automatically creates a matching Membership entry. No live Telegram auth is performed."
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Nadia Lind"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Telegram Username
              </label>
              <input
                type="text"
                required
                value={newTelegram}
                onChange={(e) => setNewTelegram(e.target.value)}
                placeholder="@nadia_fx"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Membership Tier
              </label>
              <select
                value={newTier}
                onChange={(e) => setNewTier(e.target.value as UserTier)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="Free">Free</option>
                <option value="Premium">Premium</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Account Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as AccountStatus)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Referral Code (Optional)
              </label>
              <input
                type="text"
                value={newRefCode}
                onChange={(e) => setNewRefCode(e.target.value)}
                placeholder="PH-DESK20"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#1E2E4A] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB]"
            >
              Add User
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={editingUser !== null}
        onClose={() => setEditingUser(null)}
        title={editingUser ? `Edit ${editingUser.id}` : 'Edit User'}
        subtitle="Tier changes automatically synchronize with Membership Management and Overview KPIs."
      >
        {editingUser && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={editingUser.displayName}
                  onChange={(e) => setEditingUser({ ...editingUser, displayName: e.target.value })}
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Telegram Username
                </label>
                <input
                  type="text"
                  required
                  value={editingUser.telegramUsername}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, telegramUsername: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Membership Status
                </label>
                <select
                  value={editingUser.tier}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, tier: e.target.value as UserTier })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Free">Free</option>
                  <option value="Premium">Premium</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Account Status
                </label>
                <select
                  value={editingUser.accountStatus}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      accountStatus: e.target.value as AccountStatus,
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-[#1E2E4A] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB]"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
