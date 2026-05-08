// Persists assessment state to localStorage so a refresh doesn't wipe progress.
// Keep the schema versioned so future changes can ignore old payloads.

const KEY = "lifescore.state.v1";

export interface PersistedState {
  age: number;
  income: string;
  savings: string;
  living: string;
  relationship: string;
  dependents: string;
  ctxStep: number;
  qIdx: number;
  answers: Record<string, number>;
  heroAnswered: boolean;
  heroAnswer: number | null;
  heroInsight: number | null;
  screen: string;
  savedAt: number;
}

export function loadState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || typeof parsed.savedAt !== "number") return null;
    // Drop state older than 30 days to avoid surfacing stale runs.
    if (Date.now() - parsed.savedAt > 30 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state: Omit<PersistedState, "savedAt">) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
  } catch {
    // Quota exceeded, private mode, etc. Fail silently rather than crash the app.
  }
}

export function clearState() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
