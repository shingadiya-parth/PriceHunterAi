import { INITIAL_DEMO_STATE } from '../data/demoData';
import { DashboardState } from '../types/domain';

const STORAGE_KEY = 'price_hunter_ai_stage1_demo_v1';

/**
 * Storage & API adapter boundary.
 *
 * Stage 1 (Current): Reads and persists clearly labelled demo state locally in the browser.
 * Stage 2 (Planned): Swap these methods to call Cloudflare Workers REST endpoints backed by D1
 * (e.g., GET/POST/PATCH `${import.meta.env.VITE_API_BASE_URL}/api/...`).
 * Never embed API secrets or bot tokens in frontend code.
 */
export const dataService = {
  mode: 'LOCAL_DEMO' as const,

  loadState(): DashboardState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return structuredClone(INITIAL_DEMO_STATE);
      }
      const parsed = JSON.parse(raw) as Partial<DashboardState>;
      return {
        ...structuredClone(INITIAL_DEMO_STATE),
        ...parsed,
        settings: {
          ...structuredClone(INITIAL_DEMO_STATE.settings),
          ...(parsed.settings ?? {}),
          strategy: {
            ...structuredClone(INITIAL_DEMO_STATE.settings.strategy),
            ...(parsed.settings?.strategy ?? {}),
            automatedExecutionEnabled: false, // Hard invariant: automated trading disabled
          },
        },
      };
    } catch {
      return structuredClone(INITIAL_DEMO_STATE);
    }
  },

  saveState(state: DashboardState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Gracefully ignore quota errors in private/restricted iframes
    }
  },

  resetState(): DashboardState {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return structuredClone(INITIAL_DEMO_STATE);
  },
};

export function formatCurrentUtcTimestamp(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm} UTC`;
}
