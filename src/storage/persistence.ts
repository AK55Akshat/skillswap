import { createDemoSeedState, SCHEMA_VERSION } from '../domain/seed.ts';
import type { AppState } from '../domain/types.ts';

export const STORAGE_KEY = 'skillswap_app_state_v1';

function isValidAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppState>;
  if (candidate.schemaVersion !== SCHEMA_VERSION) return false;
  if (!Array.isArray(candidate.members) || candidate.members.length === 0) return false;
  if (!Array.isArray(candidate.offers)) return false;
  if (!Array.isArray(candidate.slots)) return false;
  if (!Array.isArray(candidate.bookings)) return false;
  if (!Array.isArray(candidate.transactions)) return false;
  if (typeof candidate.activeMemberId !== 'string') return false;
  if (typeof candidate.nextSequence !== 'number') return false;

  return candidate.members.some((m) => m.id === candidate.activeMemberId);
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDemoSeedState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createDemoSeedState();
      saveAppState(seeded);
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidAppState(parsed)) {
      return parsed;
    }
  } catch {
    // Fall back to clean seed state if stored JSON is corrupted.
  }

  const seeded = createDemoSeedState();
  saveAppState(seeded);
  return seeded;
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoAppState(now = Date.now()): AppState {
  const fresh = createDemoSeedState(now);
  saveAppState(fresh);
  return fresh;
}
