// Encodes assessment context + answers into a URL hash so a shared link
// can be re-rendered into the same result by anyone who opens it.
// Hash is used (not query) so the payload never reaches the server.

export interface SharedPayload {
  age: number;
  income: string;
  savings: string;
  dependents: string;
  answers: Record<string, number>;
}

// base64url (no padding, URL-safe). Uses globalThis.btoa/atob so this works
// in the browser, in Edge route handlers, and in Node.js 16+.
function utf8ToBase64(s: string): string {
  if (typeof Buffer !== "undefined") return Buffer.from(s, "utf-8").toString("base64");
  return btoa(unescape(encodeURIComponent(s)));
}
function base64ToUtf8(s: string): string {
  if (typeof Buffer !== "undefined") return Buffer.from(s, "base64").toString("utf-8");
  return decodeURIComponent(escape(atob(s)));
}
function b64urlEncode(s: string): string {
  return utf8ToBase64(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return base64ToUtf8(b64);
}

export function encodeShare(p: SharedPayload): string {
  return b64urlEncode(JSON.stringify(p));
}

export function decodeShare(hash: string): SharedPayload | null {
  try {
    const clean = hash.startsWith("#r=") ? hash.slice(3) : hash.startsWith("#") ? hash.slice(1) : hash;
    if (!clean) return null;
    const json = b64urlDecode(clean);
    const p = JSON.parse(json) as SharedPayload;
    if (typeof p?.age !== "number" || !p?.answers) return null;
    return p;
  } catch {
    return null;
  }
}

export function buildShareUrl(p: SharedPayload): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}${window.location.pathname}#r=${encodeShare(p)}`;
}
