import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Info } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export function OverviewPage() {
  const { state, setActivePage, navigateToStrategySignals } = useDashboard();
  const [range, setRange] = useState<'7D' | '14D'>('14D');
  const [activityFilter, setActivityFilter] = useState<'All' | 'Signal' | 'Strategy' | 'User'>('All');

  const kpis = useMemo(() => {
    const totalUsers = state.users.length;
    const freeUsers = state.users.filter((u) => u.tier === 'Free').length;
    const premiumUsers = state.users.filter((u) => u.tier === 'Premium').length;
    const totalSignals = state.signals.length;
    const settled = state.signals.filter((s) => s.result === 'Win' || s.result === 'Loss');
    const wins = settled.filter((s) => s.result === 'Win').length;
    const sampleWinRate = settled.length > 0 ? Math.round((wins / settled.length) * 1000) / 10 : 0;
    const buyCount = state.signals.filter((s) => s.direction === 'BUY').length;
    const sellCount = state.signals.filter((s) => s.direction === 'SELL').length;
    const noTradeCount = state.signals.filter((s) => s.direction === 'NO TRADE').length;
    const activeStrategies = state.strategies.filter((s) => s.status === 'Active').length;

    return {
      totalUsers,
      freeUsers,
      premiumUsers,
      totalSignals,
      settledCount: settled.length,
      wins,
      sampleWinRate,
      buyCount,
      sellCount,
      noTradeCount,
      activeStrategies,
    };
  }, [state.users, state.signals, state.strategies]);

  const chartSeries = useMemo(() => {
    if (range === '7D') {
      return state.dailySeries.slice(-7);
    }
    return state.dailySeries;
  }, [state.dailySeries, range]);

  const strategyChartData = useMemo(() => {
    return state.strategies.map((strategy) => {
      const matching = state.signals.filter((s) => s.strategyName === strategy.name);
      const wins = matching.filter((s) => s.result === 'Win').length;
      const losses = matching.filter((s) => s.result === 'Loss').length;
      const skippedOrPending = matching.length - wins - losses;
      return {
        name: strategy.name,
        subtitle: strategy.subtitle,
        wins,
        losses,
        other: skippedOrPending,
        total: matching.length,
        status: strategy.status,
      };
    });
  }, [state.strategies, state.signals]);

  const filteredActivity = useMemo(() => {
    if (activityFilter === 'All') return state.activityLogs.slice(0, 8);
    return state.activityLogs.filter((a) => a.category === activityFilter).slice(0, 8);
  }, [state.activityLogs, activityFilter]);

  const systemModules = [
    {
      name: 'Admin Dashboard UI',
      state: 'Operational',
      tone: 'text-[#16A34A]',
      note: 'Stage 1 frontend prototype',
    },
    {
      name: 'Local Demo Store',
      state: 'Active (Browser)',
      tone: 'text-[#3B82F6]',
      note: 'Demo dataset persisted locally',
    },
    {
      name: 'Cloudflare Workers API',
      state: 'Not Connected',
      tone: 'text-[#94A3B8]',
      note: 'Scheduled for Stage 2',
    },
    {
      name: 'Cloudflare D1 Database',
      state: 'Not Connected',
      tone: 'text-[#94A3B8]',
      note: 'Schema blueprint ready in schema.sql',
    },
    {
      name: 'Telegram Bot Delivery',
      state: 'Not Configured',
      tone: 'text-[#94A3B8]',
      note: 'No live webhook or bot token',
    },
    {
      name: 'Market Data Feeds',
      state: 'Offline (Demo Only)',
      tone: 'text-[#94A3B8]',
      note: 'No live FX or OTC price streams',
    },
    {
      name: 'Automated Trade Execution',
      state: 'Disabled by Design',
      tone: 'text-[#EF4444]',
      note: 'Signal analysis platform only',
    },
  ];

  return (
    <div className="space-y-6">
      {state.settings.general.showDemoBanner && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#1E2E4A] bg-[#121D30] px-5 py-3.5">
          <div className="flex items-start sm:items-center gap-3 text-xs text-[#CBD5E1]">
            <Info className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong className="font-semibold text-[#F8FAFC]">Stage 1 Admin Prototype:</strong>{' '}
              {state.settings.general.maintenanceNotice} No live market prices, payments, Telegram
              bots, or database connections are active.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('settings')}
            className="text-xs font-medium text-[#3B82F6] hover:text-[#60A5FA] whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:underline"
          >
            Configure settings
          </button>
        </div>
      )}

      {/* Primary KPI Strip */}
      <section
        aria-label="Key demo metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 rounded-xl border border-[#1E2E4A] bg-[#121D30] divide-y sm:divide-y-0 sm:divide-x divide-[#1E2E4A]"
      >
        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#94A3B8]">Total Users (Demo)</span>
            <button
              type="button"
              onClick={() => setActivePage('users')}
              className="text-[#64748B] hover:text-[#3B82F6] transition-colors"
              aria-label="Open User Management"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            {kpis.totalUsers}
          </div>
          <div className="text-xs text-[#94A3B8]">
            {state.users.filter((u) => u.accountStatus === 'Active').length} active accounts
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-[#94A3B8]">Free Users (Demo)</span>
          <div className="font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            {kpis.freeUsers}
          </div>
          <div className="text-xs text-[#94A3B8] tabular-nums">
            {kpis.totalUsers > 0 ? Math.round((kpis.freeUsers / kpis.totalUsers) * 100) : 0}% of
            directory
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#94A3B8]">Premium Users (Demo)</span>
            <button
              type="button"
              onClick={() => setActivePage('memberships')}
              className="text-[#64748B] hover:text-[#3B82F6] transition-colors"
              aria-label="Open Membership Management"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="font-mono text-2xl font-semibold text-[#3B82F6] tabular-nums">
            {kpis.premiumUsers}
          </div>
          <div className="text-xs text-[#94A3B8] tabular-nums">
            {kpis.totalUsers > 0 ? Math.round((kpis.premiumUsers / kpis.totalUsers) * 100) : 0}%
            conversion share
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#94A3B8]">Signals Generated</span>
            <button
              type="button"
              onClick={() => setActivePage('signals')}
              className="text-[#64748B] hover:text-[#3B82F6] transition-colors"
              aria-label="Open Signal Management"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            {kpis.totalSignals}
          </div>
          <div className="text-xs text-[#94A3B8] font-mono tabular-nums">
            <span className="text-[#16A34A]">{kpis.buyCount} BUY</span> ·{' '}
            <span className="text-[#EF4444]">{kpis.sellCount} SELL</span> · {kpis.noTradeCount} NT
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-[#94A3B8]">Sample Signal Performance</span>
          <div className="font-mono text-2xl font-semibold text-[#16A34A] tabular-nums">
            {kpis.sampleWinRate.toFixed(1)}%
          </div>
          <div className="text-xs text-[#94A3B8] tabular-nums">
            {kpis.wins}/{kpis.settledCount} settled demo calls · {kpis.activeStrategies}/6 active
          </div>
        </div>
      </section>

      {/* Interactive Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Signal Volume Trend */}
        <div className="xl:col-span-7 rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1E2E4A]">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
                Daily Signal Output (Demo Series)
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                Sample BUY, SELL, and NO TRADE evaluations across configured strategies
              </p>
            </div>
            <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#0B1220] p-1 self-start sm:self-auto">
              {(['7D', '14D'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRange(opt)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    range === opt
                      ? 'bg-[#3B82F6] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="buyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="sellGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1E2E4A" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    border: '1px solid #1E2E4A',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="buy"
                  name="BUY (Demo)"
                  stroke="#16A34A"
                  strokeWidth={2}
                  fill="url(#buyGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="sell"
                  name="SELL (Demo)"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fill="url(#sellGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="noTrade"
                  name="NO TRADE (Demo)"
                  stroke="#3B82F6"
                  strokeWidth={1.5}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#1E2E4A] flex flex-wrap items-center gap-5 text-xs text-[#94A3B8]">
            <span>
              <span className="font-medium text-[#16A34A]">BUY</span> Directional Long
            </span>
            <span>
              <span className="font-medium text-[#EF4444]">SELL</span> Directional Short
            </span>
            <span>
              <span className="font-medium text-[#3B82F6]">NO TRADE</span> Filtered / Suppressed
            </span>
          </div>
        </div>

        {/* Strategy Distribution Chart */}
        <div className="xl:col-span-5 rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#1E2E4A]">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
                Signals by Strategy (Demo)
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                Click a strategy below to inspect its signal records
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('strategies')}
              className="text-xs font-medium text-[#3B82F6] hover:text-[#60A5FA] whitespace-nowrap shrink-0"
            >
              Manage all 6
            </button>
          </div>

          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={strategyChartData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 10, bottom: 0 }}
              >
                <CartesianGrid stroke="#1E2E4A" strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={84}
                  stroke="#64748B"
                  tick={{ fill: '#F8FAFC', fontSize: 11, fontFamily: 'JetBrains Mono' }}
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
                <Bar dataKey="wins" name="Win (Demo)" stackId="a" fill="#16A34A" radius={[0, 0, 0, 0]} />
                <Bar dataKey="losses" name="Loss (Demo)" stackId="a" fill="#EF4444" radius={[0, 0, 0, 0]} />
                <Bar
                  dataKey="other"
                  name="Pending / Skipped"
                  stackId="a"
                  fill="#3B82F6"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#1E2E4A] grid grid-cols-2 sm:grid-cols-3 gap-2">
            {state.strategies.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => navigateToStrategySignals(s.name)}
                className="text-left rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#17253D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <div className="font-mono font-medium text-[#F8FAFC] truncate">{s.name}</div>
                <div className="text-[11px] text-[#94A3B8] truncate">{s.subtitle}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Split: Recent Activity + Honest System Status */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Recent Activity */}
        <div className="xl:col-span-7 rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1E2E4A]">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">Recent Activity</h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                Local session audit trail — updates live as you interact with the dashboard
              </p>
            </div>
            <div className="inline-flex items-center rounded-lg border border-[#1E2E4A] bg-[#0B1220] p-1 self-start sm:self-auto">
              {(['All', 'Signal', 'Strategy', 'User'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActivityFilter(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activityFilter === cat
                      ? 'bg-[#3B82F6] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#1E2E4A] mt-1 flex-1">
            {filteredActivity.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#94A3B8]">
                No activity entries recorded for this category yet.
              </div>
            ) : (
              filteredActivity.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-medium text-[#F8FAFC]">{item.action}</span>
                      <span className="text-[#475569]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#3B82F6]">{item.category}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#94A3B8] truncate">{item.detail}</p>
                  </div>
                  <div className="text-[11px] font-mono text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
                    {item.timestampUtc}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* System Status */}
        <div className="xl:col-span-5 rounded-xl border border-[#1E2E4A] bg-[#121D30] p-5 flex flex-col">
          <div className="pb-4 border-b border-[#1E2E4A]">
            <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
              System Status & Integration Readiness
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Transparent Stage 1 component status — external services remain offline until Stage 2
            </p>
          </div>

          <div className="divide-y divide-[#1E2E4A] mt-1 flex-1">
            {systemModules.map((mod) => (
              <div
                key={mod.name}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#F8FAFC]">{mod.name}</div>
                  <div className="text-[11px] text-[#94A3B8] truncate">{mod.note}</div>
                </div>
                <div className={`text-xs font-medium whitespace-nowrap shrink-0 ${mod.tone}`}>
                  {mod.state}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
