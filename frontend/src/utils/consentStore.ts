/**
 * Scelte sui cookie e sui trattamenti non essenziali, conservate nel browser
 * per 12 mesi (risposta del team). Valgono anche prima del login; al login
 * vengono ritrasmesse al server (vedi syncConsentsToServer).
 */
export interface LocalConsents {
  technicalCookies: true;
  anonymousAnalytics: boolean;
  geolocation: boolean;
  routeTracking: boolean;
}

export interface StoredConsents {
  consents: LocalConsents;
  decidedAt: string;
  expiresAt: string;
}

const STORAGE_KEY = "nojam.consents";
const TTL_MONTHS = 12;

export const DEFAULT_CONSENTS: LocalConsents = {
  technicalCookies: true,
  anonymousAnalytics: false,
  geolocation: false,
  routeTracking: false,
};

/** Restituisce le scelte salvate, o null se non ci sono o sono scadute. */
export function readStoredConsents(now: Date = new Date()): StoredConsents | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const stored = JSON.parse(raw) as StoredConsents;
    if (new Date(stored.expiresAt).getTime() < now.getTime()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return stored;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function saveConsents(consents: LocalConsents, now: Date = new Date()): StoredConsents {
  const expires = new Date(now);
  expires.setMonth(expires.getMonth() + TTL_MONTHS);
  const stored: StoredConsents = {
    consents: { ...consents, technicalCookies: true },
    decidedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  return stored;
}

export function needsBanner(now: Date = new Date()): boolean {
  return readStoredConsents(now) === null;
}
