import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Copy, Plus, Search } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { CommissionStatus } from '../types/domain';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function AffiliatesPage() {
  const {
    state,
    addReferralCode,
    toggleReferralCodeStatus,
    updateCommissionStatus,
    showToast,
  } = useDashboard();

  const [activeTab, setActiveTab] = useState<'codes' | 'commissions'>('codes');
  const [search, setSearch] = useState('');
  const [commissionFilter, setCommissionFilter] = useState<'All' | CommissionStatus>('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerHandle, setNewPartnerHandle] = useState('');
  const [newRate, setNewRate] = useState(20);

  const summary = useMemo(() => {
    const totalRegistrations = state.referralCodes.reduce((sum, r) => sum + r.registrations, 0);
    const totalConversions = state.referralCodes.reduce(
      (sum, r) => sum + r.verifiedConversions,
      0
    );
    const convRate =
      totalRegistrations > 0 ? Math.round((totalConversions / totalRegistrations) * 1000) / 10 : 0;
    const totalCommission = state.commissions
      .filter((c) => c.status !== 'Rejected')
      .reduce((sum, c) => sum + c.commissionAmount, 0);
    const pendingCommission = state.commissions
      .filter((c) => c.status === 'Pending Review' || c.status === 'Approved')
      .reduce((sum, c) => sum + c.commissionAmount, 0);

    return {
      codes: state.referralCodes.length,
      totalRegistrations,
      totalConversions,
      convRate,
      totalCommission,
      pendingCommission,
    };
  }, [state.referralCodes, state.commissions]);

  const filteredCodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.referralCodes.filter((r) => {
      if (
        q &&
        !r.code.toLowerCase().includes(q) &&
        !r.partnerHandle.toLowerCase().includes(q) &&
        !r.partnerName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.referralCodes, search]);

  const filteredCommissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.commissions.filter((c) => {
      if (commissionFilter !== 'All' && c.status !== commissionFilter) return false;
      if (
        q &&
        !c.id.toLowerCase().includes(q) &&
        !c.referralCode.toLowerCase().includes(q) &&
        !c.partnerHandle.toLowerCase().includes(q) &&
        !c.referredUsername.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.commissions, search, commissionFilter]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Copied referral code ${code}`, 'success');
    } catch {
      showToast(`Referral code: ${code}`, 'info');
    }
  };

  const handleCreateCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newPartnerName.trim() || !newPartnerHandle.trim()) return;
    addReferralCode({
      code: newCode.trim().toUpperCase(),
      partnerName: newPartnerName.trim(),
      partnerHandle: newPartnerHandle.trim(),
      commissionRate: Number(newRate) || 20,
      status: 'Active',
    });
    setCreateOpen(false);
    setNewCode('');
    setNewPartnerName('');
    setNewPartnerHandle('');
    setNewRate(20);
  };

  const commissionTone = (status: CommissionStatus) => {
    if (status === 'Paid (Demo)') return 'text-[#16A34A]';
    if (status === 'Approved') return 'text-[#3B82F6]';
    if (status === 'Rejected') return 'text-[#EF4444]';
    return 'text-[#CBD5E1]';
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#1E2E4A] bg-[#121D30] divide-y lg:divide-y-0 lg:divide-x divide-[#1E2E4A]">
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Referral Codes</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {summary.codes}
          </div>
          <div className="mt-0.5 text-xs text-[#94A3B8]">
            {state.referralCodes.filter((c) => c.status === 'Active').length} active
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Referral Registrations</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {summary.totalRegistrations}
          </div>
          <div className="mt-0.5 text-xs text-[#94A3B8]">Sample demo attributions</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Verified Conversions</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#16A34A] tabular-nums">
            {summary.totalConversions}
          </div>
          <div className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
            {summary.convRate}% sample conversion rate
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Commission Ledger (Demo)</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#3B82F6] tabular-nums">
            ${summary.totalCommission.toFixed(2)}
          </div>
          <div className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
            ${summary.pendingCommission.toFixed(2)} pending payout
          </div>
        </div>
      </section>

      {/* Conversion Performance Chart */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#1E2E4A]">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Registrations vs. Verified Conversions (Demo)
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Partner code attribution summary — no live payout rails are connected in Stage 1
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Referral Code</span>
          </button>
        </div>

        <div className="mt-4 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={state.referralCodes}
              margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="#1E2E4A" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="code"
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: '#17253D', opacity: 0.4 }}
                contentStyle={{
                  backgroundColor: '#0B1220',
                  border: '1px solid #1E2E4A',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
              />
              <Bar dataKey="registrations" name="Registrations (Demo)" fill="#3B82F6" radius={[3, 3, 0, 0]} />
              <Bar
                dataKey="verifiedConversions"
                name="Verified Conversions (Demo)"
                fill="#16A34A"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tabs + Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('codes')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'codes'
                ? 'bg-[#3B82F6] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Referral Codes ({state.referralCodes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('commissions')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'commissions'
                ? 'bg-[#3B82F6] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Commission Records ({state.commissions.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'codes'
                  ? 'Search referral code or partner...'
                  : 'Search record ID, code, or user...'
              }
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#121D30] pl-9 pr-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          {activeTab === 'commissions' && (
            <select
              value={commissionFilter}
              onChange={(e) => setCommissionFilter(e.target.value as 'All' | CommissionStatus)}
              aria-label="Filter commission status"
              className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Paid (Demo)">Paid (Demo)</option>
              <option value="Rejected">Rejected</option>
            </select>
          )}
        </div>
      </section>

      {/* Table View */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] overflow-hidden">
        {activeTab === 'codes' ? (
          filteredCodes.length === 0 ? (
            <EmptyState
              title="No referral codes found"
              description="Clear your search query or create a new partner referral code."
              actionLabel="Clear Search"
              onAction={() => setSearch('')}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1E2E4A] bg-[#0E1729] text-xs font-medium text-[#94A3B8]">
                    <th className="py-3 px-4 whitespace-nowrap">Referral Code</th>
                    <th className="py-3 px-4 whitespace-nowrap">Partner</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Commission Rate</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Registrations</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Verified Conversions</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Conv. Rate</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2E4A] text-xs">
                  {filteredCodes.map((ref) => {
                    const rate =
                      ref.registrations > 0
                        ? Math.round((ref.verifiedConversions / ref.registrations) * 100)
                        : 0;
                    return (
                      <tr key={ref.id} className="hover:bg-[#17253D]/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-[#F8FAFC] whitespace-nowrap">
                          {ref.code}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="text-[#F8FAFC]">{ref.partnerName}</div>
                          <div className="text-[11px] font-mono text-[#64748B]">
                            {ref.partnerHandle} · Since {ref.createdDate}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#CBD5E1] tabular-nums whitespace-nowrap">
                          {ref.commissionRate}%
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#F8FAFC] tabular-nums whitespace-nowrap">
                          {ref.registrations}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#16A34A] tabular-nums whitespace-nowrap">
                          {ref.verifiedConversions}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                          {rate}%
                        </td>
                        <td
                          className={`py-3 px-4 font-medium whitespace-nowrap ${
                            ref.status === 'Active' ? 'text-[#16A34A]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {ref.status}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(ref.code)}
                            className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-[#F8FAFC]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleReferralCodeStatus(ref.id)}
                            className="text-[#3B82F6] hover:text-[#60A5FA] font-medium"
                          >
                            {ref.status === 'Active' ? 'Pause' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : filteredCommissions.length === 0 ? (
          <EmptyState
            title="No commission records match your filters"
            description="Adjust the status dropdown or search query to inspect demo affiliate commission entries."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setCommissionFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0E1729] text-xs font-medium text-[#94A3B8]">
                  <th className="py-3 px-4 whitespace-nowrap">Record ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Referral Code</th>
                  <th className="py-3 px-4 whitespace-nowrap">Referred User</th>
                  <th className="py-3 px-4 whitespace-nowrap">Conversion Detail</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Amount (Demo)</th>
                  <th className="py-3 px-4 whitespace-nowrap">Recorded</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2E4A] text-xs">
                {filteredCommissions.map((com) => (
                  <tr key={com.id} className="hover:bg-[#17253D]/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {com.id}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-medium text-[#F8FAFC]">{com.referralCode}</div>
                      <div className="text-[11px] font-mono text-[#64748B]">
                        {com.partnerHandle}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono text-[#F8FAFC]">{com.referredUsername}</div>
                      <div className="text-[11px] font-mono text-[#64748B]">
                        {com.referredUserId}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#CBD5E1] whitespace-nowrap">
                      {com.planConverted}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#F8FAFC] tabular-nums whitespace-nowrap">
                      ${com.commissionAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {com.recordedDate}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={com.status}
                        onChange={(e) =>
                          updateCommissionStatus(com.id, e.target.value as CommissionStatus)
                        }
                        aria-label={`Commission status for ${com.id}`}
                        className={`rounded-md border border-[#1E2E4A] bg-[#0B1220] px-2.5 py-1 text-xs font-medium focus:border-[#3B82F6] focus:outline-none ${commissionTone(
                          com.status
                        )}`}
                      >
                        <option value="Pending Review">Pending Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Paid (Demo)">Paid (Demo)</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create Referral Code Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Referral Code"
        subtitle="Adds a demo partner attribution code to local state."
      >
        <form onSubmit={handleCreateCode} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Referral Code
              </label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="PH-ALPHA25"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Commission Rate (%)
              </label>
              <input
                type="number"
                min={5}
                max={50}
                required
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value))}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] tabular-nums focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Partner Name
              </label>
              <input
                type="text"
                required
                value={newPartnerName}
                onChange={(e) => setNewPartnerName(e.target.value)}
                placeholder="Alpha Desk Media"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Partner Telegram Handle
              </label>
              <input
                type="text"
                required
                value={newPartnerHandle}
                onChange={(e) => setNewPartnerHandle(e.target.value)}
                placeholder="@alpha_desk"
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
              Create Code
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
