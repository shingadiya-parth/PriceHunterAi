import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import {
  MarketType,
  SignalDirection,
  SignalRecord,
  SignalResult,
  StrategyName,
} from '../types/domain';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

const STRATEGY_NAMES: StrategyName[] = [
  'SOLARI',
  'LUMINA',
  'ASTRAQ',
  'KORRA',
  'COGNIMATIC',
  'NEOVISION',
];

export function SignalsPage() {
  const {
    state,
    strategyFilterForSignals,
    clearStrategyFilterForSignals,
    addSignal,
    updateSignalResult,
    deleteSignal,
    showToast,
  } = useDashboard();

  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'All' | SignalDirection>('All');
  const [strategyFilter, setStrategyFilter] = useState<'All' | StrategyName>(
    strategyFilterForSignals
  );
  const [resultFilter, setResultFilter] = useState<'All' | SignalResult>('All');
  const [timeframeFilter, setTimeframeFilter] = useState<string>('All');
  const [selectedSignal, setSelectedSignal] = useState<SignalRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // New demo signal form state
  const [newAsset, setNewAsset] = useState('EUR/USD');
  const [newMarketType, setNewMarketType] = useState<MarketType>('Forex');
  const [newDirection, setNewDirection] = useState<SignalDirection>('BUY');
  const [newStrategy, setNewStrategy] = useState<StrategyName>('SOLARI');
  const [newTimeframe, setNewTimeframe] = useState('5m');
  const [newExpiry, setNewExpiry] = useState('5m');
  const [newIndicatorSummary, setNewIndicatorSummary] = useState(
    'EMA9 > EMA21 > EMA50 (Demo Snapshot)'
  );
  const [newResult, setNewResult] = useState<SignalResult>('Pending');
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    if (strategyFilterForSignals !== 'All') {
      setStrategyFilter(strategyFilterForSignals);
    }
  }, [strategyFilterForSignals]);

  const filteredSignals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.signals.filter((s) => {
      if (directionFilter !== 'All' && s.direction !== directionFilter) return false;
      if (strategyFilter !== 'All' && s.strategyName !== strategyFilter) return false;
      if (resultFilter !== 'All' && s.result !== resultFilter) return false;
      if (timeframeFilter !== 'All' && s.timeframe !== timeframeFilter) return false;
      if (
        q &&
        !s.asset.toLowerCase().includes(q) &&
        !s.id.toLowerCase().includes(q) &&
        !s.strategyName.toLowerCase().includes(q) &&
        !s.indicatorSummary.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.signals, search, directionFilter, strategyFilter, resultFilter, timeframeFilter]);

  const stats = useMemo(() => {
    const buy = filteredSignals.filter((s) => s.direction === 'BUY').length;
    const sell = filteredSignals.filter((s) => s.direction === 'SELL').length;
    const noTrade = filteredSignals.filter((s) => s.direction === 'NO TRADE').length;
    const settled = filteredSignals.filter((s) => s.result === 'Win' || s.result === 'Loss');
    const wins = settled.filter((s) => s.result === 'Win').length;
    const rate = settled.length > 0 ? Math.round((wins / settled.length) * 1000) / 10 : 0;
    return { total: filteredSignals.length, buy, sell, noTrade, wins, settled: settled.length, rate };
  }, [filteredSignals]);

  const resetFilters = () => {
    setSearch('');
    setDirectionFilter('All');
    setStrategyFilter('All');
    setResultFilter('All');
    setTimeframeFilter('All');
    clearStrategyFilterForSignals();
  };

  const handleExportCsv = () => {
    const headers = [
      'Signal ID',
      'Timestamp UTC',
      'Asset',
      'Market',
      'Action',
      'Strategy',
      'Timeframe',
      'Expiry',
      'Indicator Values',
      'Result (Demo)',
    ];
    const rows = filteredSignals.map((s) => [
      s.id,
      s.timestampUtc,
      s.asset,
      s.marketType,
      s.direction,
      s.strategyName,
      s.timeframe,
      s.expiryDuration,
      `"${s.indicatorSummary.replace(/"/g, '""')}"`,
      s.result,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `price-hunter-ai-demo-signals-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredSignals.length} demo signal rows to CSV`, 'success');
  };

  const handleCreateSignal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.trim() || !newIndicatorSummary.trim()) return;
    addSignal({
      asset: newAsset.trim(),
      marketType: newMarketType,
      direction: newDirection,
      strategyName: newStrategy,
      timeframe: newTimeframe,
      expiryDuration: newExpiry,
      indicatorSummary: newIndicatorSummary.trim(),
      indicatorDetails: [
        {
          label: 'Primary Snapshot',
          value: newIndicatorSummary.trim(),
          interpretation: `Recorded via ${newStrategy} (Stage 1 Demo)`,
        },
      ],
      result: newDirection === 'NO TRADE' ? 'Skipped' : newResult,
      notes: newNotes.trim() || 'Manually created sample signal in Stage 1 prototype.',
    });
    setCreateOpen(false);
    setNewNotes('');
  };

  const directionColor = (dir: SignalDirection) => {
    if (dir === 'BUY') return 'text-[#16A34A]';
    if (dir === 'SELL') return 'text-[#EF4444]';
    return 'text-[#94A3B8]';
  };

  const resultColor = (res: SignalResult) => {
    if (res === 'Win') return 'text-[#16A34A]';
    if (res === 'Loss') return 'text-[#EF4444]';
    if (res === 'Pending') return 'text-[#3B82F6]';
    return 'text-[#94A3B8]';
  };

  // Sync currently inspected signal when state updates
  const activeInspect = selectedSignal
    ? state.signals.find((s) => s.id === selectedSignal.id) ?? null
    : null;

  return (
    <div className="space-y-6">
      {/* Filtered KPI Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-5 rounded-xl border border-[#1E2E4A] bg-[#121D30] divide-y lg:divide-y-0 lg:divide-x divide-[#1E2E4A]">
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">Matching Signals</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">BUY Signals</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#16A34A] tabular-nums">
            {stats.buy}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">SELL Signals</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#EF4444] tabular-nums">
            {stats.sell}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#94A3B8]">NO TRADE</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#94A3B8] tabular-nums">
            {stats.noTrade}
          </div>
        </div>
        <div className="p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-[#94A3B8]">Sample Win Rate</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
            {stats.settled > 0 ? `${stats.rate.toFixed(1)}%` : '—'}
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search asset, ID, strategy, or indicator values..."
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#121D30] pl-9 pr-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#17253D] transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5 text-[#94A3B8]" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Demo Signal</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1">
            {(['All', 'BUY', 'SELL', 'NO TRADE'] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setDirectionFilter(dir)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  directionFilter === dir
                    ? 'bg-[#3B82F6] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>

          <select
            value={strategyFilter}
            onChange={(e) => {
              const val = e.target.value as 'All' | StrategyName;
              setStrategyFilter(val);
              if (val === 'All') clearStrategyFilterForSignals();
            }}
            aria-label="Filter by strategy"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="All">All Strategies</option>
            {STRATEGY_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value as 'All' | SignalResult)}
            aria-label="Filter by result"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="All">All Results</option>
            <option value="Win">Win (Demo)</option>
            <option value="Loss">Loss (Demo)</option>
            <option value="Pending">Pending</option>
            <option value="Skipped">Skipped</option>
          </select>

          <select
            value={timeframeFilter}
            onChange={(e) => setTimeframeFilter(e.target.value)}
            aria-label="Filter by timeframe"
            className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="All">All Timeframes</option>
            <option value="1m">1m</option>
            <option value="5m">5m</option>
            <option value="15m">15m</option>
            <option value="1h">1h</option>
          </select>

          {(search ||
            directionFilter !== 'All' ||
            strategyFilter !== 'All' ||
            resultFilter !== 'All' ||
            timeframeFilter !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#3B82F6] hover:text-[#60A5FA] px-2 py-1 whitespace-nowrap"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Signals Table */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] overflow-hidden">
        {filteredSignals.length === 0 ? (
          <EmptyState
            title="No signal records match your filters"
            description="Try clearing active filters or log a new sample signal record to test the management workflow."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0E1729] text-xs font-medium text-[#94A3B8]">
                  <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                  <th className="py-3 px-4 whitespace-nowrap">Asset</th>
                  <th className="py-3 px-4 whitespace-nowrap">Action</th>
                  <th className="py-3 px-4 whitespace-nowrap">Strategy</th>
                  <th className="py-3 px-4 whitespace-nowrap">TF / Expiry</th>
                  <th className="py-3 px-4 whitespace-nowrap">Indicator Values (Demo)</th>
                  <th className="py-3 px-4 whitespace-nowrap">Result</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2E4A] text-xs">
                {filteredSignals.map((sig) => (
                  <tr
                    key={sig.id}
                    onClick={() => setSelectedSignal(sig)}
                    className="hover:bg-[#17253D]/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                      {sig.timestampUtc}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#F8FAFC]">{sig.asset}</div>
                      <div className="text-[11px] text-[#64748B]">{sig.marketType}</div>
                    </td>
                    <td
                      className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${directionColor(
                        sig.direction
                      )}`}
                    >
                      {sig.direction}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#F8FAFC] whitespace-nowrap">
                      {sig.strategyName}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#CBD5E1] tabular-nums whitespace-nowrap">
                      {sig.timeframe} / {sig.expiryDuration}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#94A3B8] max-w-xs truncate">
                      {sig.indicatorSummary}
                    </td>
                    <td
                      className={`py-3 px-4 font-medium whitespace-nowrap ${resultColor(sig.result)}`}
                    >
                      {sig.result}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSignal(sig);
                        }}
                        className="inline-flex items-center gap-1 text-[#3B82F6] hover:text-[#60A5FA] font-medium"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Signal Detail Inspection Modal */}
      <Modal
        open={activeInspect !== null}
        onClose={() => setSelectedSignal(null)}
        title={activeInspect ? `${activeInspect.asset} · ${activeInspect.direction}` : 'Signal Detail'}
        subtitle={
          activeInspect
            ? `${activeInspect.id} · ${activeInspect.strategyName} · ${activeInspect.timestampUtc} (Demo Record)`
            : undefined
        }
      >
        {activeInspect && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[#1E2E4A] text-xs">
              <div>
                <div className="text-[#94A3B8]">Strategy</div>
                <div className="mt-1 font-mono font-semibold text-[#F8FAFC]">
                  {activeInspect.strategyName}
                </div>
              </div>
              <div>
                <div className="text-[#94A3B8]">Market</div>
                <div className="mt-1 font-medium text-[#F8FAFC]">{activeInspect.marketType}</div>
              </div>
              <div>
                <div className="text-[#94A3B8]">Timeframe</div>
                <div className="mt-1 font-mono text-[#F8FAFC]">{activeInspect.timeframe}</div>
              </div>
              <div>
                <div className="text-[#94A3B8]">Expiry Duration</div>
                <div className="mt-1 font-mono text-[#F8FAFC]">{activeInspect.expiryDuration}</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-[#F8FAFC] mb-2">
                Indicator Values Snapshot (Sample Data)
              </div>
              <div className="divide-y divide-[#1E2E4A] rounded-lg border border-[#1E2E4A] bg-[#0B1220]">
                {activeInspect.indicatorDetails.map((item, i) => (
                  <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="text-[#F8FAFC] font-medium">{item.label}</div>
                      <div className="text-[#94A3B8] text-[11px]">{item.interpretation}</div>
                    </div>
                    <div className="font-mono text-[#3B82F6] tabular-nums whitespace-nowrap">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {activeInspect.notes && (
              <div className="text-xs text-[#94A3B8] leading-relaxed">
                <span className="font-medium text-[#F8FAFC]">Analysis note:</span>{' '}
                {activeInspect.notes}
              </div>
            )}

            <div className="pt-4 border-t border-[#1E2E4A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-[#94A3B8]">Update Demo Result:</span>
                {(['Win', 'Loss', 'Pending', 'Skipped'] as const).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => updateSignalResult(activeInspect.id, res)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                      activeInspect.result === res
                        ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-[#F8FAFC]'
                        : 'border-[#1E2E4A] bg-[#0B1220] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  deleteSignal(activeInspect.id);
                  setSelectedSignal(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EF4444] hover:text-[#F87171] self-start sm:self-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Record</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Demo Signal Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Log Demo Signal Record"
        subtitle="Creates a sample analysis signal in local demo state. No Telegram alerts or live trades are dispatched."
      >
        <form onSubmit={handleCreateSignal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Asset Pair</label>
              <select
                value={newAsset}
                onChange={(e) => {
                  const pair = e.target.value;
                  setNewAsset(pair);
                  setNewMarketType(pair.includes('OTC') ? 'OTC' : 'Forex');
                }}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                {state.markets.map((m) => (
                  <option key={m.id} value={m.pair}>
                    {m.pair} ({m.marketType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Strategy</label>
              <select
                value={newStrategy}
                onChange={(e) => setNewStrategy(e.target.value as StrategyName)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                {STRATEGY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Action</label>
              <select
                value={newDirection}
                onChange={(e) => setNewDirection(e.target.value as SignalDirection)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
                <option value="NO TRADE">NO TRADE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Analysis Timeframe
              </label>
              <select
                value={newTimeframe}
                onChange={(e) => setNewTimeframe(e.target.value)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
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
                Expiry Duration
              </label>
              <select
                value={newExpiry}
                onChange={(e) => setNewExpiry(e.target.value)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                {['1m', '3m', '5m', '10m', '15m', '30m'].map((exp) => (
                  <option key={exp} value={exp}>
                    {exp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Indicator Values Summary
              </label>
              <input
                type="text"
                required
                value={newIndicatorSummary}
                onChange={(e) => setNewIndicatorSummary(e.target.value)}
                placeholder="e.g., RSI 29.4 · MACD bullish crossover"
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Demo Result
              </label>
              <select
                value={newDirection === 'NO TRADE' ? 'Skipped' : newResult}
                disabled={newDirection === 'NO TRADE'}
                onChange={(e) => setNewResult(e.target.value as SignalResult)}
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none disabled:opacity-60"
              >
                <option value="Pending">Pending</option>
                <option value="Win">Win</option>
                <option value="Loss">Loss</option>
                <option value="Skipped">Skipped</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Analysis Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Context on technical structure or filter rationale..."
              className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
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
              Save Demo Signal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
