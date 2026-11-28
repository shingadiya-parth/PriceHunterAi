export type PageId =
  | 'overview'
  | 'strategies'
  | 'signals'
  | 'users'
  | 'markets'
  | 'memberships'
  | 'affiliates'
  | 'settings';

export type StrategyName =
  | 'SOLARI'
  | 'LUMINA'
  | 'ASTRAQ'
  | 'KORRA'
  | 'COGNIMATIC'
  | 'NEOVISION';

export type MarketType = 'Forex' | 'OTC';

export type SignalDirection = 'BUY' | 'SELL' | 'NO TRADE';

export type SignalResult = 'Win' | 'Loss' | 'Pending' | 'Skipped';

export type UserTier = 'Free' | 'Premium';

export type AccountStatus = 'Active' | 'Suspended' | 'Pending Verification';

export type MarketAvailability = 'Available' | 'Maintenance' | 'Closed';

export type DataSourceStatus = 'Not Connected' | 'Standby' | 'Maintenance';

export type SubscriptionStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Cancelled';

export type CommissionStatus = 'Pending Review' | 'Approved' | 'Paid (Demo)' | 'Rejected';

export interface StrategyParameter {
  key: string;
  label: string;
  value: string;
  unit?: string;
}

export interface Strategy {
  id: string;
  name: StrategyName;
  subtitle: string;
  category: string;
  description: string;
  indicators: string[];
  supportedMarkets: 'Forex' | 'OTC' | 'Both';
  defaultTimeframe: string;
  defaultExpiry: string;
  minConfidence: number;
  status: 'Active' | 'Paused';
  parameters: StrategyParameter[];
  updatedAt: string;
}

export interface IndicatorReading {
  label: string;
  value: string;
  interpretation: string;
}

export interface SignalRecord {
  id: string;
  asset: string;
  marketType: MarketType;
  direction: SignalDirection;
  strategyName: StrategyName;
  timeframe: string;
  expiryDuration: string;
  indicatorSummary: string;
  indicatorDetails: IndicatorReading[];
  timestampUtc: string;
  result: SignalResult;
  notes?: string;
}

export interface UserRecord {
  id: string;
  telegramUsername: string;
  displayName: string;
  tier: UserTier;
  registrationDate: string;
  accountStatus: AccountStatus;
  referredByCode?: string;
}

export interface MarketPair {
  id: string;
  pair: string;
  marketType: MarketType;
  sessionSchedule: string;
  dataSource: string;
  dataSourceStatus: DataSourceStatus;
  availability: MarketAvailability;
  defaultTimeframes: string[];
}

export interface MembershipRecord {
  id: string;
  userId: string;
  telegramUsername: string;
  displayName: string;
  plan: UserTier;
  status: SubscriptionStatus;
  startDate: string;
  expiryDate: string | null;
  billingSource: string;
}

export interface ReferralCodeRecord {
  id: string;
  code: string;
  partnerHandle: string;
  partnerName: string;
  commissionRate: number;
  registrations: number;
  verifiedConversions: number;
  status: 'Active' | 'Paused';
  createdDate: string;
}

export interface CommissionRecord {
  id: string;
  referralCode: string;
  partnerHandle: string;
  referredUserId: string;
  referredUsername: string;
  planConverted: string;
  commissionAmount: number;
  status: CommissionStatus;
  recordedDate: string;
}

export interface ActivityLogItem {
  id: string;
  category: 'Strategy' | 'Signal' | 'User' | 'Market' | 'Membership' | 'Affiliate' | 'Settings';
  action: string;
  detail: string;
  actor: string;
  timestampUtc: string;
}

export interface DailySignalSeriesPoint {
  date: string;
  buy: number;
  sell: number;
  noTrade: number;
  sampleWinRate: number;
}

export interface PlatformSettings {
  general: {
    platformName: string;
    adminTimezone: string;
    defaultDisplayFormat: 'UTC 24h' | 'Local 24h';
    showDemoBanner: boolean;
    maintenanceNotice: string;
  };
  strategy: {
    defaultTimeframe: string;
    defaultExpiry: string;
    minConfidenceThreshold: number;
    pairCooldownMinutes: number;
    suppressLowVolatility: boolean;
    automatedExecutionEnabled: false; // Explicitly disabled by design
  };
  telegram: {
    botUsername: string;
    freeChannelId: string;
    premiumChannelId: string;
    dispatchBuySell: boolean;
    dispatchNoTrade: boolean;
    includeIndicatorValues: boolean;
    messageHeader: string;
  };
  dataSource: {
    primaryForexProvider: string;
    otcFeedAdapter: string;
    pollingIntervalSeconds: number;
    workersApiBaseUrl: string;
    d1BindingName: string;
  };
}

export interface DashboardState {
  strategies: Strategy[];
  signals: SignalRecord[];
  users: UserRecord[];
  markets: MarketPair[];
  memberships: MembershipRecord[];
  referralCodes: ReferralCodeRecord[];
  commissions: CommissionRecord[];
  activityLogs: ActivityLogItem[];
  dailySeries: DailySignalSeriesPoint[];
  settings: PlatformSettings;
}
