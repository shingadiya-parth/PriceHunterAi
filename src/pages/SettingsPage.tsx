import React, { useEffect, useState } from 'react';
import { Lock, RotateCcw, Save, ShieldAlert } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { PlatformSettings } from '../types/domain';

type SettingsTab = 'general' | 'strategy' | 'telegram' | 'datasource';

export function SettingsPage() {
  const { state, updateSettings, resetDemoData } = useDashboard();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [draft, setDraft] = useState<PlatformSettings>(() => structuredClone(state.settings));

  useEffect(() => {
    setDraft(structuredClone(state.settings));
  }, [state.settings]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(state.settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleDiscard = () => {
    setDraft(structuredClone(state.settings));
  };

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: 'general', label: 'General Settings' },
    { id: 'strategy', label: 'Strategy Settings' },
    { id: 'telegram', label: 'Telegram Configuration' },
    { id: 'datasource', label: 'Data Source Configuration' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Tabs + Save Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center rounded-lg border border-[#1E2E4A] bg-[#121D30] p-1 gap-1 self-start">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#3B82F6] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          {isDirty && (
            <button
              type="button"
              onClick={handleDiscard}
              className="rounded-lg border border-[#1E2E4A] bg-[#121D30] px-3.5 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] whitespace-nowrap"
            >
              Discard
            </button>
          )}
          <button
            type="submit"
            disabled={!isDirty}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#2563EB] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <section className="rounded-xl border border-[#1E2E4A] bg-[#121D30] p-6">
        {activeTab === 'general' && (
          <div className="space-y-6 max-w-2xl">
            <div className="pb-4 border-b border-[#1E2E4A]">
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                General Settings
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Workspace naming, display conventions, and Stage 1 prototype state management.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Platform Brand Name
                </label>
                <input
                  type="text"
                  value={draft.general.platformName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: { ...draft.general, platformName: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Admin Reporting Timezone
                </label>
                <select
                  value={draft.general.adminTimezone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: { ...draft.general, adminTimezone: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="UTC">UTC (Coordinated Universal Time)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="America/New_York">America/New_York (ET)</option>
                  <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Overview Prototype Notice Copy
              </label>
              <input
                type="text"
                value={draft.general.maintenanceNotice}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    general: { ...draft.general, maintenanceNotice: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.general.showDemoBanner}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    general: { ...draft.general, showDemoBanner: e.target.checked },
                  })
                }
                className="mt-0.5 h-4 w-4 rounded border-[#1E2E4A] bg-[#0B1220] accent-[#3B82F6]"
              />
              <div>
                <div className="text-xs font-medium text-[#F8FAFC]">
                  Display Stage 1 Demo Banner on Overview
                </div>
                <div className="text-xs text-[#94A3B8]">
                  Keeps prototype boundaries clearly visible to reviewers and stakeholders.
                </div>
              </div>
            </label>

            <div className="pt-5 border-t border-[#1E2E4A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#F8FAFC]">Restore Local Demo Dataset</div>
                <div className="text-xs text-[#94A3B8]">
                  Clears browser-saved edits and reloads the clean Stage 1 demo records.
                </div>
              </div>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#17253D] whitespace-nowrap self-start sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#94A3B8]" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'strategy' && (
          <div className="space-y-6 max-w-2xl">
            <div className="pb-4 border-b border-[#1E2E4A]">
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Global Strategy Settings
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Default analysis parameters applied across SOLARI, LUMINA, ASTRAQ, KORRA,
                COGNIMATIC, and NEOVISION.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Default Analysis Timeframe
                </label>
                <select
                  value={draft.strategy.defaultTimeframe}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      strategy: { ...draft.strategy, defaultTimeframe: e.target.value },
                    })
                  }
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
                  Default Expiry Duration
                </label>
                <select
                  value={draft.strategy.defaultExpiry}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      strategy: { ...draft.strategy, defaultExpiry: e.target.value },
                    })
                  }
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Global Minimum Confidence Threshold (%)
                </label>
                <input
                  type="number"
                  min={50}
                  max={95}
                  value={draft.strategy.minConfidenceThreshold}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      strategy: {
                        ...draft.strategy,
                        minConfidenceThreshold: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] tabular-nums focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Same-Pair Cooldown Window (Minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={draft.strategy.pairCooldownMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      strategy: {
                        ...draft.strategy,
                        pairCooldownMinutes: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] tabular-nums focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.strategy.suppressLowVolatility}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    strategy: { ...draft.strategy, suppressLowVolatility: e.target.checked },
                  })
                }
                className="mt-0.5 h-4 w-4 rounded border-[#1E2E4A] bg-[#0B1220] accent-[#3B82F6]"
              />
              <div>
                <div className="text-xs font-medium text-[#F8FAFC]">
                  Force NO TRADE During Low-Volatility Squeezes
                </div>
                <div className="text-xs text-[#94A3B8]">
                  Uses KORRA volatility thresholds to suppress directional calls in flat markets.
                </div>
              </div>
            </label>

            <div className="pt-4 border-t border-[#1E2E4A] flex items-start gap-3 text-xs text-[#94A3B8]">
              <ShieldAlert className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-[#F8FAFC]">
                  Automated Trade Execution: Permanently Disabled
                </div>
                <p className="mt-0.5 leading-relaxed">
                  PRICE HUNTER AI is designed strictly for technical signal analysis and human
                  review. Broker execution APIs are excluded from the platform architecture.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'telegram' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <div className="xl:col-span-7 space-y-5">
              <div className="pb-4 border-b border-[#1E2E4A] flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                    Telegram Configuration
                  </h2>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Channel routing metadata and dispatch templates prepared for Stage 2 Cloudflare
                    Worker webhooks.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#94A3B8] whitespace-nowrap shrink-0">
                  Status: Not Connected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Bot Username (Reference)
                  </label>
                  <input
                    type="text"
                    value={draft.telegram.botUsername}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, botUsername: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Message Header Line
                  </label>
                  <input
                    type="text"
                    value={draft.telegram.messageHeader}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, messageHeader: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Free Channel ID (Demo)
                  </label>
                  <input
                    type="text"
                    value={draft.telegram.freeChannelId}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, freeChannelId: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Premium Channel ID (Demo)
                  </label>
                  <input
                    type="text"
                    value={draft.telegram.premiumChannelId}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, premiumChannelId: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-center gap-3 cursor-pointer text-xs text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={draft.telegram.dispatchBuySell}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, dispatchBuySell: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                  <span>Dispatch BUY / SELL alerts to configured channels (Stage 2)</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer text-xs text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={draft.telegram.dispatchNoTrade}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, dispatchNoTrade: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                  <span>Include NO TRADE filter summaries in Premium channel</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer text-xs text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={draft.telegram.includeIndicatorValues}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        telegram: { ...draft.telegram, includeIndicatorValues: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                  <span>Attach technical indicator values to outgoing signal messages</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#1E2E4A] flex items-start gap-2.5 text-xs text-[#94A3B8]">
                <Lock className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                <span>
                  Bot tokens are intentionally omitted from frontend configuration. Provision{' '}
                  <code className="font-mono text-[#CBD5E1]">TELEGRAM_BOT_TOKEN</code> exclusively
                  via Cloudflare Workers secrets in Stage 2.
                </span>
              </div>
            </div>

            {/* Live Template Preview */}
            <div className="xl:col-span-5">
              <div className="rounded-lg border border-[#1E2E4A] bg-[#0B1220] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F8FAFC]">Message Template Preview</span>
                  <span className="text-[#94A3B8]">Sample Only</span>
                </div>
                <pre className="font-mono text-xs text-[#CBD5E1] whitespace-pre-wrap leading-relaxed bg-[#121D30] rounded-lg border border-[#1E2E4A] p-3.5">
{`${draft.telegram.messageHeader}
Asset: EUR/USD (Forex)
Action: BUY
Strategy: SOLARI (EMA 9, 21, 50)
Timeframe: ${draft.strategy.defaultTimeframe} · Expiry: ${draft.strategy.defaultExpiry}${
  draft.telegram.includeIndicatorValues
    ? '\nIndicators: EMA9 > EMA21 > EMA50'
    : ''
}
Channel: ${draft.telegram.premiumChannelId}
Note: Technical analysis only (Demo)`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'datasource' && (
          <div className="space-y-6 max-w-2xl">
            <div className="pb-4 border-b border-[#1E2E4A] flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Data Source & Cloudflare Workers Configuration
                </h2>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Prepared for zero-cost / serverless Cloudflare Workers + D1 deployment in Stage 2.
                </p>
              </div>
              <span className="text-xs font-medium text-[#94A3B8] whitespace-nowrap shrink-0">
                Feeds: Offline
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Primary Forex Feed Adapter
                </label>
                <select
                  value={draft.dataSource.primaryForexProvider}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      dataSource: { ...draft.dataSource, primaryForexProvider: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Twelve Data REST (Planned Stage 2)">
                    Twelve Data REST (Planned Stage 2)
                  </option>
                  <option value="OANDA Practice REST (Planned Stage 2)">
                    OANDA Practice REST (Planned Stage 2)
                  </option>
                  <option value="Alpha Vantage FX (Planned Stage 2)">
                    Alpha Vantage FX (Planned Stage 2)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  OTC Feed Bridge
                </label>
                <input
                  type="text"
                  value={draft.dataSource.otcFeedAdapter}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      dataSource: { ...draft.dataSource, otcFeedAdapter: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Future Cloudflare Workers API URL
                </label>
                <input
                  type="url"
                  value={draft.dataSource.workersApiBaseUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      dataSource: { ...draft.dataSource, workersApiBaseUrl: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  D1 Database Binding
                </label>
                <input
                  type="text"
                  value={draft.dataSource.d1BindingName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      dataSource: { ...draft.dataSource, d1BindingName: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Planned Polling Interval (Seconds)
              </label>
              <input
                type="number"
                min={15}
                max={300}
                value={draft.dataSource.pollingIntervalSeconds}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dataSource: {
                      ...draft.dataSource,
                      pollingIntervalSeconds: Number(e.target.value),
                    },
                  })
                }
                className="w-40 rounded-lg border border-[#1E2E4A] bg-[#0B1220] px-3 py-2 text-sm font-mono text-[#F8FAFC] tabular-nums focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-[#1E2E4A] flex items-start gap-2.5 text-xs text-[#94A3B8]">
              <Lock className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
              <span>
                No external API keys are accepted or stored in browser code. Configure provider keys
                server-side using <code className="font-mono text-[#CBD5E1]">wrangler secret put</code>{' '}
                when deploying Stage 2 Workers alongside <code className="font-mono text-[#CBD5E1]">schema.sql</code>.
              </span>
            </div>
          </div>
        )}
      </section>
    </form>
  );
}
