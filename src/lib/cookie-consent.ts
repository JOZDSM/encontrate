export const COOKIE_CONSENT_KEY = "encontrate.cookieConsent";
export const COOKIE_CONSENT_EVENT = "encontrate:cookie-consent";
export const COOKIE_PREFERENCES_EVENT = "encontrate:cookie-preferences";

/** Bump when the accepted purposes change, so an older choice is asked again. */
export const COOKIE_CONSENT_VERSION = 2;

export type CookieConsent = {
  analytics: boolean;
  decidedAt: string;
  version: number;
};

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsent>;
    if (typeof parsed.analytics !== "boolean" || !parsed.decidedAt) return null;
    if (parsed.version !== COOKIE_CONSENT_VERSION) return null;
    return {
      analytics: parsed.analytics,
      decidedAt: parsed.decidedAt,
      version: parsed.version,
    };
  } catch {
    return null;
  }
}

export function writeCookieConsent(analytics: boolean): CookieConsent {
  const consent = {
    analytics,
    decidedAt: new Date().toISOString(),
    version: COOKIE_CONSENT_VERSION,
  };
  window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
  return consent;
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(COOKIE_PREFERENCES_EVENT));
}

function deleteCookie(name: string) {
  const expires = "Max-Age=0; path=/";
  document.cookie = `${name}=; ${expires}`;
  document.cookie = `${name}=; ${expires}; domain=${window.location.hostname}`;
  document.cookie = `${name}=; ${expires}; domain=.${window.location.hostname}`;
}

/** Drop analytics identifiers left from before consent, or after a rejection. */
export function clearAnalyticsStorage() {
  if (typeof window === "undefined") return;
  for (const part of document.cookie.split(";")) {
    const name = part.trim().split("=")[0];
    if (!name) continue;
    if (name === "_ga" || name.startsWith("_ga_") || name.startsWith("_gid") || name.startsWith("ph_")) {
      deleteCookie(name);
    }
  }
  const stale: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && (key.startsWith("ph_") || key.includes("posthog"))) stale.push(key);
  }
  for (const key of stale) window.localStorage.removeItem(key);
}
