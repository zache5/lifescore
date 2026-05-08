// Tracks whether the user has unlocked the premium action plan.
// V1 storage: localStorage flag keyed per result. This is intentionally weak;
// V2 will replace the dev unlock + add Stripe Checkout with a server-verified
// session_id flow. The flag schema below is ready for that upgrade.

const KEY_PREFIX = "lifescore.unlocked.v1.";

export interface Entitlement {
  unlockedAt: number;
  source: "dev" | "stripe";
  // For Stripe path: stripe checkout session id used to issue this unlock.
  stripeSessionId?: string;
}

export function isUnlocked(runId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}${runId}`);
    if (!raw) return false;
    const e = JSON.parse(raw) as Entitlement;
    return !!e?.unlockedAt;
  } catch {
    return false;
  }
}

export function setUnlocked(runId: string, source: Entitlement["source"], stripeSessionId?: string) {
  if (typeof window === "undefined") return;
  try {
    const e: Entitlement = { unlockedAt: Date.now(), source, stripeSessionId };
    localStorage.setItem(`${KEY_PREFIX}${runId}`, JSON.stringify(e));
  } catch {}
}

export function clearUnlock(runId: string) {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(`${KEY_PREFIX}${runId}`); } catch {}
}

// "Just unlocked" pulse: written by App right after Stripe verification, read
// once by the results UI to render a welcome banner, then cleared.
const JUST_PREFIX = "lifescore.just-unlocked.v1.";
export function markJustUnlocked(runId: string) {
  if (typeof window === "undefined") return;
  try { sessionStorage.setItem(`${JUST_PREFIX}${runId}`, "1"); } catch {}
}
export function consumeJustUnlocked(runId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const v = sessionStorage.getItem(`${JUST_PREFIX}${runId}`);
    if (v) sessionStorage.removeItem(`${JUST_PREFIX}${runId}`);
    return v === "1";
  } catch { return false; }
}
