import { PetCareState } from '../types/petCare';

const LEDGER_STORAGE_KEY = 'asteroid_city_pet_ledger_v1';
const CARETAKER_STORAGE_KEY = 'asteroid_city_pet_caretaker_v1';

/**
 * ============================================================================
 * FIRESTORE LIVE SYNC HOOKS (READY FOR FIREBASE CONNECTION)
 * ============================================================================
 * To enable live multi-caretaker sync with Firebase Firestore:
 *   1. Install Firebase SDK: `npm install firebase`
 *   2. Provide your Firebase project config via Vite env vars
 *      (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, etc.)
 *   3. Wire `initializeApp` / `getFirestore` inside `firestoreSyncHooks` below.
 *
 * Target Firestore document path:
 *   `households/{householdId}/ledgers/primary`
 *
 * When `isFirestoreConfigured()` returns false, the app automatically falls
 * back to `localStorage` with live cross-tab `storage` event synchronization.
 * ============================================================================
 */

export interface FirestoreSyncHooks {
  /** Returns true when a live Firebase config has been provided. */
  isConfigured: () => boolean;
  /**
   * Subscribe to real-time updates from Firestore (`onSnapshot`).
   * Return an unsubscribe function.
   */
  subscribe: (
    householdId: string,
    onRemoteState: (state: PetCareState) => void
  ) => () => void;
  /**
   * Persist the updated ledger document to Firestore (`setDoc(..., { merge: true })`).
   */
  save: (householdId: string, state: PetCareState) => Promise<void>;
}

export const DEFAULT_HOUSEHOLD_ID = 'asteroid-sector-01';

export const firestoreSyncHooks: FirestoreSyncHooks = {
  isConfigured: () => {
    // Replace with: Boolean(import.meta.env.VITE_FIREBASE_PROJECT_ID)
    return false;
  },

  subscribe: (_householdId, _onRemoteState) => {
    // [FIRESTORE HOOK] Attach `onSnapshot(doc(db, 'households', householdId, 'ledgers', 'primary'), ...)` here.
    return () => {
      // Unsubscribe listener when component unmounts
    };
  },

  save: async (_householdId, _state) => {
    // [FIRESTORE HOOK] Write `await setDoc(doc(db, 'households', householdId, 'ledgers', 'primary'), state, { merge: true })` here.
  },
};

export function loadLocalLedgerState(): PetCareState | null {
  try {
    const raw = window.localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PetCareState;
    if (!parsed || typeof parsed !== 'object' || !parsed.inventory) {
      return null;
    }
    if (!parsed.inventory.antinol) {
      parsed.inventory.antinol = {
        key: 'antinol',
        name: 'Antinol',
        qty: 60,
        unit: 'doses',
        dailyRate: 1,
        lastEditedBy: parsed.inventory.food?.lastEditedBy || 'Setup',
        lastEditedAt: parsed.inventory.food?.lastEditedAt || 'Default',
      };
    }
    if (!parsed.acknowledgedAlertsToday) {
      parsed.acknowledgedAlertsToday = {};
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalLedgerState(state: PetCareState): void {
  try {
    window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in private browsing contexts
  }
}

export function loadLocalCaretaker(): string {
  try {
    return window.localStorage.getItem(CARETAKER_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveLocalCaretaker(name: string): void {
  try {
    window.localStorage.setItem(CARETAKER_STORAGE_KEY, name.trim());
  } catch {
    // Ignore storage errors
  }
}

/**
 * Unified persistence subscriber:
 * - Uses Firestore `onSnapshot` when `firestoreSyncHooks.isConfigured()` is true.
 * - Falls back to cross-tab `localStorage` synchronization otherwise.
 */
export function subscribeToLedgerSync(
  onUpdate: (nextState: PetCareState) => void,
  householdId: string = DEFAULT_HOUSEHOLD_ID
): () => void {
  if (firestoreSyncHooks.isConfigured()) {
    return firestoreSyncHooks.subscribe(householdId, (remote) => {
      saveLocalLedgerState(remote);
      onUpdate(remote);
    });
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== LEDGER_STORAGE_KEY || !event.newValue) return;
    try {
      const next = JSON.parse(event.newValue) as PetCareState;
      if (next && next.inventory) {
        onUpdate(next);
      }
    } catch {
      // Ignore malformed external updates
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}

/**
 * Unified persistence writer:
 * - Writes immediately to `localStorage` for instant zero-latency UI response.
 * - Mirrors to Firestore via `firestoreSyncHooks.save` when connected.
 */
export function persistLedgerState(
  state: PetCareState,
  householdId: string = DEFAULT_HOUSEHOLD_ID
): void {
  saveLocalLedgerState(state);
  if (firestoreSyncHooks.isConfigured()) {
    void firestoreSyncHooks.save(householdId, state);
  }
}
