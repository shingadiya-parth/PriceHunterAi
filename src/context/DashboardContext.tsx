import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dataService, formatCurrentUtcTimestamp } from '../services/dataService';
import {
  AccountStatus,
  ActivityLogItem,
  CommissionStatus,
  DashboardState,
  MarketAvailability,
  MarketPair,
  PageId,
  PlatformSettings,
  ReferralCodeRecord,
  SignalRecord,
  SignalResult,
  Strategy,
  StrategyName,
  SubscriptionStatus,
  UserRecord,
  UserTier,
} from '../types/domain';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'info' | 'success' | 'warning';
}

interface DashboardContextValue {
  state: DashboardState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  strategyFilterForSignals: StrategyName | 'All';
  navigateToStrategySignals: (strategyName: StrategyName) => void;
  clearStrategyFilterForSignals: () => void;
  toast: ToastMessage | null;
  showToast: (title: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;

  // Strategy actions
  toggleStrategyStatus: (strategyId: string) => void;
  updateStrategy: (updated: Strategy) => void;

  // Signal actions
  addSignal: (signal: Omit<SignalRecord, 'id' | 'timestampUtc'>) => void;
  updateSignalResult: (signalId: string, result: SignalResult) => void;
  deleteSignal: (signalId: string) => void;

  // User actions
  addUser: (user: Omit<UserRecord, 'id' | 'registrationDate'>) => void;
  updateUser: (
    userId: string,
    patch: {
      displayName?: string;
      telegramUsername?: string;
      tier?: UserTier;
      accountStatus?: AccountStatus;
    }
  ) => void;

  // Market actions
  addMarket: (market: Omit<MarketPair, 'id'>) => void;
  updateMarketAvailability: (marketId: string, availability: MarketAvailability) => void;
  updateMarket: (market: MarketPair) => void;

  // Membership actions
  updateMembership: (
    membershipId: string,
    patch: {
      plan: UserTier;
      status: SubscriptionStatus;
      expiryDate: string | null;
    }
  ) => void;

  // Affiliate actions
  addReferralCode: (
    record: Omit<ReferralCodeRecord, 'id' | 'registrations' | 'verifiedConversions' | 'createdDate'>
  ) => void;
  toggleReferralCodeStatus: (codeId: string) => void;
  updateCommissionStatus: (commissionId: string, status: CommissionStatus) => void;

  // Settings & demo reset
  updateSettings: (settings: PlatformSettings) => void;
  resetDemoData: () => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

function makeActivity(
  category: ActivityLogItem['category'],
  action: string,
  detail: string
): ActivityLogItem {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    action,
    detail,
    actor: 'Admin (Local)',
    timestampUtc: formatCurrentUtcTimestamp(),
  };
}

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DashboardState>(() => dataService.loadState());
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [strategyFilterForSignals, setStrategyFilterForSignals] = useState<StrategyName | 'All'>('All');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    dataService.saveState(state);
  }, [state]);

  const showToast = useCallback((title: string, tone: ToastMessage['tone'] = 'info') => {
    const id = String(Date.now());
    setToast({ id, title, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigateToStrategySignals = useCallback((strategyName: StrategyName) => {
    setStrategyFilterForSignals(strategyName);
    setActivePage('signals');
  }, []);

  const clearStrategyFilterForSignals = useCallback(() => {
    setStrategyFilterForSignals('All');
  }, []);

  const toggleStrategyStatus = useCallback(
    (strategyId: string) => {
      setState((prev) => {
        const target = prev.strategies.find((s) => s.id === strategyId);
        if (!target) return prev;
        const nextStatus: Strategy['status'] = target.status === 'Active' ? 'Paused' : 'Active';
        const updatedStrategies = prev.strategies.map((s) =>
          s.id === strategyId
            ? { ...s, status: nextStatus, updatedAt: formatCurrentUtcTimestamp() }
            : s
        );
        return {
          ...prev,
          strategies: updatedStrategies,
          activityLogs: [
            makeActivity('Strategy', `Strategy ${nextStatus.toLowerCase()}`, `${target.name} (${target.subtitle}) set to ${nextStatus}`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast('Strategy status updated in local demo state', 'success');
    },
    [showToast]
  );

  const updateStrategy = useCallback(
    (updated: Strategy) => {
      setState((prev) => ({
        ...prev,
        strategies: prev.strategies.map((s) =>
          s.id === updated.id ? { ...updated, updatedAt: formatCurrentUtcTimestamp() } : s
        ),
        activityLogs: [
          makeActivity(
            'Strategy',
            'Strategy parameters updated',
            `${updated.name} · ${updated.defaultTimeframe}/${updated.defaultExpiry} · Min confidence ${updated.minConfidence}%`
          ),
          ...prev.activityLogs,
        ].slice(0, 40),
      }));
      showToast(`${updated.name} configuration saved locally`, 'success');
    },
    [showToast]
  );

  const addSignal = useCallback(
    (signal: Omit<SignalRecord, 'id' | 'timestampUtc'>) => {
      const idNum = String(Math.floor(10 + Math.random() * 89));
      const newRecord: SignalRecord = {
        ...signal,
        id: `SIG-DEMO-${idNum}${String(Date.now()).slice(-2)}`,
        timestampUtc: formatCurrentUtcTimestamp(),
      };
      setState((prev) => {
        const nextDaily = [...prev.dailySeries];
        if (nextDaily.length > 0) {
          const last = { ...nextDaily[nextDaily.length - 1] };
          if (signal.direction === 'BUY') last.buy += 1;
          else if (signal.direction === 'SELL') last.sell += 1;
          else last.noTrade += 1;
          nextDaily[nextDaily.length - 1] = last;
        }
        return {
          ...prev,
          signals: [newRecord, ...prev.signals],
          dailySeries: nextDaily,
          activityLogs: [
            makeActivity(
              'Signal',
              'Demo signal created',
              `${newRecord.strategyName} · ${newRecord.asset} · ${newRecord.direction} (${newRecord.timeframe} / ${newRecord.expiryDuration})`
            ),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast(`Demo signal ${newRecord.asset} (${newRecord.direction}) recorded`, 'success');
    },
    [showToast]
  );

  const updateSignalResult = useCallback(
    (signalId: string, result: SignalResult) => {
      setState((prev) => {
        const target = prev.signals.find((s) => s.id === signalId);
        if (!target) return prev;
        return {
          ...prev,
          signals: prev.signals.map((s) => (s.id === signalId ? { ...s, result } : s)),
          activityLogs: [
            makeActivity('Signal', 'Signal result updated', `${target.id} (${target.asset}) marked ${result}`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast(`Signal outcome updated to ${result}`, 'success');
    },
    [showToast]
  );

  const deleteSignal = useCallback(
    (signalId: string) => {
      setState((prev) => {
        const target = prev.signals.find((s) => s.id === signalId);
        if (!target) return prev;
        return {
          ...prev,
          signals: prev.signals.filter((s) => s.id !== signalId),
          activityLogs: [
            makeActivity('Signal', 'Demo signal removed', `${target.id} (${target.asset} · ${target.strategyName}) deleted`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast('Demo signal removed', 'info');
    },
    [showToast]
  );

  const addUser = useCallback(
    (user: Omit<UserRecord, 'id' | 'registrationDate'>) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const nextNum = 1041 + prev.users.length + 1;
        const userId = `USR-${nextNum}`;
        const normalizedHandle = user.telegramUsername.startsWith('@')
          ? user.telegramUsername
          : `@${user.telegramUsername}`;
        const newUser: UserRecord = {
          ...user,
          id: userId,
          telegramUsername: normalizedHandle,
          registrationDate: today,
        };
        const memId = `MEM-${9001 + prev.memberships.length + 1}`;
        const expiryDate =
          user.tier === 'Premium'
            ? new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
            : null;
        return {
          ...prev,
          users: [newUser, ...prev.users],
          memberships: [
            {
              id: memId,
              userId,
              telegramUsername: normalizedHandle,
              displayName: user.displayName,
              plan: user.tier,
              status: 'Active',
              startDate: today,
              expiryDate,
              billingSource: user.tier === 'Premium' ? 'Manual Demo Record' : 'Default Tier',
            },
            ...prev.memberships,
          ],
          activityLogs: [
            makeActivity('User', 'Demo user added', `${normalizedHandle} (${userId}) registered as ${user.tier}`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast('Demo user added and synced with memberships', 'success');
    },
    [showToast]
  );

  const updateUser = useCallback(
    (
      userId: string,
      patch: {
        displayName?: string;
        telegramUsername?: string;
        tier?: UserTier;
        accountStatus?: AccountStatus;
      }
    ) => {
      setState((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        if (!target) return prev;
        const normalizedHandle =
          patch.telegramUsername !== undefined
            ? patch.telegramUsername.startsWith('@')
              ? patch.telegramUsername
              : `@${patch.telegramUsername}`
            : target.telegramUsername;

        const nextTier = patch.tier ?? target.tier;
        const nextName = patch.displayName ?? target.displayName;
        const nextStatus = patch.accountStatus ?? target.accountStatus;

        const updatedUsers = prev.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                displayName: nextName,
                telegramUsername: normalizedHandle,
                tier: nextTier,
                accountStatus: nextStatus,
              }
            : u
        );

        const updatedMemberships = prev.memberships.map((m) => {
          if (m.userId !== userId) return m;
          const nextExpiry =
            nextTier === 'Premium'
              ? m.expiryDate ?? new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
              : null;
          const nextMemStatus: SubscriptionStatus =
            nextTier === 'Premium' ? 'Active' : m.status === 'Expired' ? 'Expired' : 'Active';
          return {
            ...m,
            displayName: nextName,
            telegramUsername: normalizedHandle,
            plan: nextTier,
            expiryDate: nextExpiry,
            status: nextMemStatus,
          };
        });

        return {
          ...prev,
          users: updatedUsers,
          memberships: updatedMemberships,
          activityLogs: [
            makeActivity(
              'User',
              'User record updated',
              `${normalizedHandle} (${userId}) · ${nextTier} · ${nextStatus}`
            ),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast('User profile updated across dashboard', 'success');
    },
    [showToast]
  );

  const addMarket = useCallback(
    (market: Omit<MarketPair, 'id'>) => {
      const id = `mkt-${market.pair.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString().slice(-3)}`;
      setState((prev) => ({
        ...prev,
        markets: [{ ...market, id }, ...prev.markets],
        activityLogs: [
          makeActivity('Market', 'Currency pair added', `${market.pair} (${market.marketType}) · ${market.availability}`),
          ...prev.activityLogs,
        ].slice(0, 40),
      }));
      showToast(`${market.pair} added to market directory`, 'success');
    },
    [showToast]
  );

  const updateMarketAvailability = useCallback(
    (marketId: string, availability: MarketAvailability) => {
      setState((prev) => {
        const target = prev.markets.find((m) => m.id === marketId);
        if (!target) return prev;
        return {
          ...prev,
          markets: prev.markets.map((m) => (m.id === marketId ? { ...m, availability } : m)),
          activityLogs: [
            makeActivity('Market', 'Market availability changed', `${target.pair} set to ${availability}`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast(`Market availability set to ${availability}`, 'success');
    },
    [showToast]
  );

  const updateMarket = useCallback(
    (market: MarketPair) => {
      setState((prev) => ({
        ...prev,
        markets: prev.markets.map((m) => (m.id === market.id ? market : m)),
        activityLogs: [
          makeActivity('Market', 'Market configuration updated', `${market.pair} (${market.marketType}) updated`),
          ...prev.activityLogs,
        ].slice(0, 40),
      }));
      showToast(`${market.pair} configuration saved`, 'success');
    },
    [showToast]
  );

  const updateMembership = useCallback(
    (
      membershipId: string,
      patch: { plan: UserTier; status: SubscriptionStatus; expiryDate: string | null }
    ) => {
      setState((prev) => {
        const target = prev.memberships.find((m) => m.id === membershipId);
        if (!target) return prev;
        return {
          ...prev,
          memberships: prev.memberships.map((m) =>
            m.id === membershipId
              ? {
                  ...m,
                  plan: patch.plan,
                  status: patch.status,
                  expiryDate: patch.plan === 'Free' ? null : patch.expiryDate,
                }
              : m
          ),
          users: prev.users.map((u) => (u.id === target.userId ? { ...u, tier: patch.plan } : u)),
          activityLogs: [
            makeActivity(
              'Membership',
              'Membership updated',
              `${target.telegramUsername} (${target.id}) · ${patch.plan} · ${patch.status}`
            ),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast('Membership record updated and synced with Users', 'success');
    },
    [showToast]
  );

  const addReferralCode = useCallback(
    (
      record: Omit<ReferralCodeRecord, 'id' | 'registrations' | 'verifiedConversions' | 'createdDate'>
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      const cleanCode = record.code.trim().toUpperCase();
      const handle = record.partnerHandle.startsWith('@')
        ? record.partnerHandle
        : `@${record.partnerHandle}`;
      setState((prev) => ({
        ...prev,
        referralCodes: [
          {
            ...record,
            id: `ref-${Date.now()}`,
            code: cleanCode,
            partnerHandle: handle,
            registrations: 0,
            verifiedConversions: 0,
            createdDate: today,
          },
          ...prev.referralCodes,
        ],
        activityLogs: [
          makeActivity('Affiliate', 'Referral code created', `${cleanCode} assigned to ${handle} (${record.commissionRate}%)`),
          ...prev.activityLogs,
        ].slice(0, 40),
      }));
      showToast(`Referral code ${cleanCode} created`, 'success');
    },
    [showToast]
  );

  const toggleReferralCodeStatus = useCallback(
    (codeId: string) => {
      setState((prev) => {
        const target = prev.referralCodes.find((r) => r.id === codeId);
        if (!target) return prev;
        const nextStatus = target.status === 'Active' ? 'Paused' : 'Active';
        return {
          ...prev,
          referralCodes: prev.referralCodes.map((r) =>
            r.id === codeId ? { ...r, status: nextStatus } : r
          ),
          activityLogs: [
            makeActivity('Affiliate', `Referral code ${nextStatus.toLowerCase()}`, `${target.code} (${target.partnerHandle}) set to ${nextStatus}`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast('Referral code status updated', 'success');
    },
    [showToast]
  );

  const updateCommissionStatus = useCallback(
    (commissionId: string, status: CommissionStatus) => {
      setState((prev) => {
        const target = prev.commissions.find((c) => c.id === commissionId);
        if (!target) return prev;
        return {
          ...prev,
          commissions: prev.commissions.map((c) =>
            c.id === commissionId ? { ...c, status } : c
          ),
          activityLogs: [
            makeActivity('Affiliate', 'Commission status changed', `${target.id} (${target.partnerHandle}) marked ${status}`),
            ...prev.activityLogs,
          ].slice(0, 40),
        };
      });
      showToast(`Commission marked ${status}`, 'success');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (settings: PlatformSettings) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...settings,
          strategy: {
            ...settings.strategy,
            automatedExecutionEnabled: false,
          },
        },
        activityLogs: [
          makeActivity('Settings', 'Platform settings saved', 'Configuration updated in local Stage 1 store'),
          ...prev.activityLogs,
        ].slice(0, 40),
      }));
      showToast('Settings saved locally (Stage 1 prototype)', 'success');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = dataService.resetState();
    setState(fresh);
    showToast('Demo dataset restored to initial Stage 1 state', 'info');
  }, [showToast]);

  return (
    <DashboardContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        strategyFilterForSignals,
        navigateToStrategySignals,
        clearStrategyFilterForSignals,
        toast,
        showToast,
        dismissToast,
        toggleStrategyStatus,
        updateStrategy,
        addSignal,
        updateSignalResult,
        deleteSignal,
        addUser,
        updateUser,
        addMarket,
        updateMarketAvailability,
        updateMarket,
        updateMembership,
        addReferralCode,
        toggleReferralCodeStatus,
        updateCommissionStatus,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used inside DashboardProvider');
  }
  return ctx;
}
