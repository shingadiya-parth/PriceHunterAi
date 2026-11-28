import React, { useMemo, useState } from 'react';
import { Info, Pencil, Plus, Search } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import {
  DataSourceStatus,
  MarketAvailability,
  MarketPair,
  MarketType,
} from '../types/domain';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function MarketsPage() {
  const { state, addMarket, updateMarketAvailability, updateMarket } = useDashboard();
  const [search, setSearch] = useState('');
  const [marketTypeFilter, setMarketTypeFilter] = useState<'All' | MarketType>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | MarketAvailability>('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [newPair, setNewPair] = useState('');
  const [newType, setNewType] = useState<MarketType>('Forex');
  const [newSchedule, setNewSchedule] = useState('Mon–Fri · 00:00–22:00 UTC');
  const [newSource, setNewSource] = useState('Twelve Data Adapter (Planned)');
  const [newAvailability, setNewAvailability] = useState<MarketAvailability>('Available');

  const [editingMarket, setEditingMarket] = useState<MarketPair | null>(null);

  const filteredMarkets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.markets.filter((m) => {
      if (marketTypeFilter !== 'All' && m.marketType !== marketTypeFilter) return false;
      if (availabilityFilter !== 'All' && m.availability !== availabilityFilter) return false;
      if (
        q &&
        !m.pair.toLowerCase().includes(q) &&
        !m.dataSource.toLowerCase().includes(q) &&
        !m.sessionSchedule.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.markets, search, marketTypeFilter, availabilityFilter]);

  const counts = useMemo(
    () => ({
      total: state.markets.length,
      forex: state.markets.filter((m) => m.marketType === 'Forex').length,
      otc: state.markets.filter((m) => m.marketType === 'OTC').length,
      available: state.markets.filter((m) => m.availability === 'Available').length,
    }),
    [state.markets]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPair.trim()) return;
    addMarket({
      pair: newPair.trim().toUpperCase(),
      marketType: newType,
      sessionSchedule: newSchedule.trim() || 'Mon–Fri · 00:00–22:00 UTC',
      dataSource: newSource.trim() || 'Adapter Pending Stage 2',
      dataSourceStatus: 'Not Connected',
      availability: newAvailability,
      defaultTimeframes: ['5m', '15m'],
    });
    setCreateOpen(false);
    setNewPair('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMarket) return;
    updateMarket(editingMarket);
    setEditingMarket(null);
  };

  const availabilityColor = (avail: MarketAvailability) => {
    if (avail === 'Available') return 'text-[#16A34A]';
    if (avail === 'Maintenance') return 'text-[#3B82F6]';
    return 'text-[#EF4444]';
  };

  return (
    <div className="space-y-6">
      {/* Transparent Data Feed Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-[#1E2E4A] bg-[#121D30] px-5 py-3.5 text-xs text-[#CBD5E1]">
        <Info className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold text-[#F8FAFC]">No Live Price Feeds Active:</strong>{' '}
          Stage 1 manages currency pair registries and scheduling metadata only. Forex and OTC feed
          adapters will be provisioned through Cloudflare Workers in Stage 2.
        </span>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#1E2E4A] bg-[#121D30] divide-y lg:divide-y-0 lg:divide-x divide-[#1E2E4A]">
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Configured Pairs</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {counts.total}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Forex Pairs</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {counts.forex}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">OTC Pairs</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#3B82F6] tabular-nums">
            {counts.otc}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Marked Available</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#16A34A] tabular-nums">
            {counts.available} / {counts.total}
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
              placeholder="Search currency pair or planned data source..."
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#121D30] pl-9 pr-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1 self-start sm:self-auto">
            {(['All', 'Forex', 'OTC'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setMarketTypeFilter(type)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  marketTypeFilter === type
                    ? 'bg-[#3B82F6] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as 'All' | MarketAvailability)}
            aria-label="Filter by availability"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none self-start sm:self-auto"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Currency Pair</span>
        </button>
      </section>

      {/* Markets Table */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] overflow-hidden">
        {filteredMarkets.length === 0 ? (
          <EmptyState
            title="No markets match your filters"
            description="Reset the market type or search query to inspect Forex and OTC currency pairs."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setMarketTypeFilter('All');
              setAvailabilityFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0E1729] text-xs font-medium text-[#94A3B8]">
                  <th className="py-3 px-4 whitespace-nowrap">Currency Pair</th>
                  <th className="py-3 px-4 whitespace-nowrap">Market Type</th>
                  <th className="py-3 px-4 whitespace-nowrap">Session Schedule</th>
                  <th className="py-3 px-4 whitespace-nowrap">Data Source & Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Availability</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Configure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2E4A] text-xs">
                {filteredMarkets.map((market) => (
                  <tr key={market.id} className="hover:bg-[#17253D]/60 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-semibold text-[#F8FAFC]">{market.pair}</div>
                      <div className="text-[11px] font-mono text-[#64748B]">
                        TF: {market.defaultTimeframes.join(', ')}
                      </div>
                    </td>
                    <td
                      className={`py-3 px-4 font-medium whitespace-nowrap ${
                        market.marketType === 'OTC' ? 'text-[#3B82F6]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {market.marketType}
                    </td>
                    <td className="py-3 px-4 text-[#94A3B8] whitespace-nowrap">
                      {market.sessionSchedule}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="text-[#CBD5E1]">{market.dataSource}</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        Feed: {market.dataSourceStatus} (Stage 1)
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={market.availability}
                        onChange={(e) =>
                          updateMarketAvailability(
                            market.id,
                            e.target.value as MarketAvailability
                          )
                        }
                        aria-label={`Availability for ${market.pair}`}
                        className={`rounded-md border border-[#1E2E4A] bg-[#0B1220] px-2.5 py-1 text-xs font-medium focus:border-[#3B82F6] focus:outline-none ${availabilityColor(
                          market.availability
                        )}`}
                      >
                        <option value="Available" className="text-[#16A34A]">
                          Available
                        </option>
                        <option value="Maintenance" className="text-[#3B82F6]">
                          Maintenance
                        </option>
                        <option value="Closed" className="text-[#EF4444]">
                          Closed
                        </option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditingMarket({ ...market })}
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

      {/* Add Pair Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Currency Pair"
        subtitle="Register a Forex or OTC pair in the local Stage 1 directory."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Currency Pair
              </label>
              <input
                type="text"
                required
                value={newPair}
                onChange={(e) => setNewPair(e.target.value)}
                placeholder="e.g., NZD/USD or EUR/CAD (OTC)"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Market Type</label>
              <select
                value={newType}
                onChange={(e) => {
                  const next = e.target.value as MarketType;
                  setNewType(next);
                  setNewSchedule(
                    next === 'OTC' ? '24/7 Extended Weekend Desk' : 'Mon–Fri · 00:00–22:00 UTC'
                  );
                  setNewSource(
                    next === 'OTC'
                      ? 'Worker OTC Bridge (Planned)'
                      : 'Twelve Data Adapter (Planned)'
                  );
                }}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="Forex">Forex</option>
                <option value="OTC">OTC</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Session Schedule
              </label>
              <input
                type="text"
                value={newSchedule}
                onChange={(e) => setNewSchedule(e.target.value)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Initial Availability
              </label>
              <select
                value={newAvailability}
                onChange={(e) => setNewAvailability(e.target.value as MarketAvailability)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="Available">Available</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Planned Data Source Adapter
            </label>
            <input
              type="text"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
            />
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
              Add Pair
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Market Modal */}
      <Modal
        open={editingMarket !== null}
        onClose={() => setEditingMarket(null)}
        title={editingMarket ? `Configure ${editingMarket.pair}` : 'Edit Market'}
        subtitle="Update market metadata and Stage 2 adapter labels."
      >
        {editingMarket && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Market Type
                </label>
                <select
                  value={editingMarket.marketType}
                  onChange={(e) =>
                    setEditingMarket({
                      ...editingMarket,
                      marketType: e.target.value as MarketType,
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Forex">Forex</option>
                  <option value="OTC">OTC</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Feed Status (Stage 1)
                </label>
                <select
                  value={editingMarket.dataSourceStatus}
                  onChange={(e) =>
                    setEditingMarket({
                      ...editingMarket,
                      dataSourceStatus: e.target.value as DataSourceStatus,
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Not Connected">Not Connected</option>
                  <option value="Standby">Standby</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Session Schedule
              </label>
              <input
                type="text"
                value={editingMarket.sessionSchedule}
                onChange={(e) =>
                  setEditingMarket({ ...editingMarket, sessionSchedule: e.target.value })
                }
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Planned Data Source
              </label>
              <input
                type="text"
                value={editingMarket.dataSource}
                onChange={(e) => setEditingMarket({ ...editingMarket, dataSource: e.target.value })}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-[#1E2E4A] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingMarket(null)}
                className="rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB]"
              >
                Save Pair
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
