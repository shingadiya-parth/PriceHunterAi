import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { Strategy } from '../types/domain';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function StrategiesPage() {
  const { state, toggleStrategyStatus, updateStrategy, navigateToStrategySignals } = useDashboard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Paused'>('All');
  const [marketFilter, setMarketFilter] = useState<'All' | 'Both' | 'Forex' | 'OTC'>('All');
  const [editing, setEditing] = useState<Strategy | null>(null);

  const filteredStrategies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.strategies.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (marketFilter !== 'All' && s.supportedMarkets !== marketFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.subtitle.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.indicators.some((i) => i.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [state.strategies, search, statusFilter, marketFilter]);

  const strategyMetrics = useMemo(() => {
    const map: Record<string, { total: number; wins: number; losses: number; winRate: number | null }> = {};
    for (const s of state.strategies) {
      const records = state.signals.filter((sig) => sig.strategyName === s.name);
      const wins = records.filter((r) => r.result === 'Win').length;
      const losses = records.filter((r) => r.result === 'Loss').length;
      const settled = wins + losses;
      map[s.name] = {
        total: records.length,
        wins,
        losses,
        winRate: settled > 0 ? Math.round((wins / settled) * 100) : null,
      };
    }
    return map;
  }, [state.strategies, state.signals]);

  const chartData = useMemo(
    () =>
      state.strategies.map((s) => ({
        name: s.name,
        signals: strategyMetrics[s.name]?.total ?? 0,
        wins: strategyMetrics[s.name]?.wins ?? 0,
        losses: strategyMetrics[s.name]?.losses ?? 0,
      })),
    [state.strategies, strategyMetrics]
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateStrategy(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Summary + Compact Chart */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
              Six Core Analysis Strategies
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">
              Manage rule parameters, target markets, and evaluation state for PRICE HUNTER AI
              signal engines. All strategies generate technical analysis signals only — automated
              order execution is permanently disabled.
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#1E2E4A] grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-[#94A3B8]">Configured</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
                {state.strategies.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#94A3B8]">Active (Demo)</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#16A34A] tabular-nums">
                {state.strategies.filter((s) => s.status === 'Active').length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#94A3B8]">Paused</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#94A3B8] tabular-nums">
                {state.strategies.filter((s) => s.status === 'Paused').length}
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1E2E4A]">
            <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Demo Signal Distribution Across Strategies
            </h3>
            <span className="text-xs text-[#94A3B8]">Sample records only</span>
          </div>
          <div className="mt-3 h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#1E2E4A" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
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
                <Bar dataKey="wins" name="Win (Demo)" fill="#16A34A" radius={[3, 3, 0, 0]} />
                <Bar dataKey="losses" name="Loss (Demo)" fill="#EF4444" radius={[3, 3, 0, 0]} />
                <Bar dataKey="signals" name="Total Sample Signals" fill="#3B82F6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search strategy name, indicator, or rule..."
            className="w-full rounded-lg border border-[#1E2E4A] bg-[#121D30] pl-9 pr-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1">
            {(['All', 'Active', 'Paused'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-[#3B82F6] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <select
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value as typeof marketFilter)}
            aria-label="Filter by market type"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="All">All Markets</option>
            <option value="Both">Forex & OTC</option>
            <option value="Forex">Forex Only</option>
            <option value="OTC">OTC Only</option>
          </select>
        </div>
      </section>

      {/* Six Strategy Cards */}
      {filteredStrategies.length === 0 ? (
        <div className="rounded-xl border border-[#1E2E4A] bg-[#121D30]">
          <EmptyState
            title="No strategies match your filters"
            description="Adjust the status, market filter, or search term to view the six configured trading strategies."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setStatusFilter('All');
              setMarketFilter('All');
            }}
          />
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredStrategies.map((strategy) => {
            const m = strategyMetrics[strategy.name];
            return (
              <article
                key={strategy.id}
                className="rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <h3 className="font-mono text-base font-semibold tracking-tight text-[#F8FAFC]">
                          {strategy.name}
                        </h3>
                        <span className="text-sm font-medium text-[#3B82F6]">
                          {strategy.subtitle}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#94A3B8] flex-wrap">
                        <span>{strategy.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {strategy.supportedMarkets === 'Both'
                            ? 'Forex & OTC'
                            : `${strategy.supportedMarkets} Only`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          TF {strategy.defaultTimeframe} / Exp {strategy.defaultExpiry}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStrategyStatus(strategy.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                        strategy.status === 'Active'
                          ? 'border-[#16A34A]/40 bg-[#16A34A]/10 text-[#16A34A] hover:bg-[#16A34A]/20'
                          : 'border-[#1E2E4A] bg-[#0B1220] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {strategy.status === 'Active' ? 'Active' : 'Paused'}
                    </button>
                  </div>

                  {/* Description */}
                  <p className="mt-3 text-xs text-[#CBD5E1] leading-relaxed">
                    {strategy.description}
                  </p>

                  {/* Parameter Grid */}
                  <div className="mt-4 pt-4 border-t border-[#1E2E4A] grid grid-cols-2 gap-x-6 gap-y-2.5">
                    {strategy.parameters.map((param) => (
                      <div key={param.key} className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="text-[#94A3B8] truncate">{param.label}</span>
                        <span className="font-mono text-[#F8FAFC] tabular-nums whitespace-nowrap">
                          {param.value}
                          {param.unit ? ` ${param.unit}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Row */}
                <div className="mt-5 pt-4 border-t border-[#1E2E4A] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#94A3B8] font-mono tabular-nums">
                    {m.total} demo signals ·{' '}
                    {m.winRate !== null ? (
                      <span className="text-[#F8FAFC]">{m.winRate}% sample win</span>
                    ) : (
                      <span>No settled calls</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(structuredClone(strategy))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] hover:bg-[#17253D] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#94A3B8]" />
                      <span>Configure</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToStrategySignals(strategy.name)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#3B82F6]/15 px-3 py-1.5 text-xs font-medium text-[#3B82F6] hover:bg-[#3B82F6]/25 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                    >
                      <span>View Signals</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Strategy Configuration Modal */}
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Configure ${editing.name} (${editing.subtitle})` : 'Configure Strategy'}
        subtitle="Changes are saved to your local Stage 1 prototype store and logged to Recent Activity."
      >
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Market Scope
                </label>
                <select
                  value={editing.supportedMarkets}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      supportedMarkets: e.target.value as Strategy['supportedMarkets'],
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Both">Forex & OTC</option>
                  <option value="Forex">Forex Only</option>
                  <option value="OTC">OTC Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Default Timeframe
                </label>
                <select
                  value={editing.defaultTimeframe}
                  onChange={(e) => setEditing({ ...editing, defaultTimeframe: e.target.value })}
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] font-mono focus:border-[#3B82F6] focus:outline-none"
                >
                  {['1m', '5m', '15m', '30m', '1h'].map((tf) => (
                    <option key={tf} value={tf}>
                      {tf}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Default Expiry
                </label>
                <select
                  value={editing.defaultExpiry}
                  onChange={(e) => setEditing({ ...editing, defaultExpiry: e.target.value })}
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] font-mono focus:border-[#3B82F6] focus:outline-none"
                >
                  {['1m', '3m', '5m', '10m', '15m', '30m'].map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label className="font-medium text-[#94A3B8]">
                  Minimum Confidence Threshold (NO TRADE below threshold)
                </label>
                <span className="font-mono text-[#F8FAFC] tabular-nums">
                  {editing.minConfidence}%
                </span>
              </div>
              <input
                type="range"
                min={55}
                max={95}
                value={editing.minConfidence}
                onChange={(e) => setEditing({ ...editing, minConfidence: Number(e.target.value) })}
                className="w-full accent-[#3B82F6]"
              />
            </div>

            <div className="pt-3 border-t border-[#1E2E4A] space-y-3">
              <div className="text-xs font-medium text-[#F8FAFC]">Indicator Parameters</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {editing.parameters.map((param, idx) => (
                  <div key={param.key}>
                    <label className="block text-xs text-[#94A3B8] mb-1">
                      {param.label} {param.unit ? `(${param.unit})` : ''}
                    </label>
                    <input
                      type="text"
                      value={param.value}
                      onChange={(e) => {
                        const nextParams = editing.parameters.map((p, i) =>
                          i === idx ? { ...p, value: e.target.value } : p
                        );
                        setEditing({ ...editing, parameters: nextParams });
                      }}
                      className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#1E2E4A] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] transition-colors"
              >
                Save Parameters
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
