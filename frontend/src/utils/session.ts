const SESSION_KEY = "nojam.session";

export interface StoredSession {
  token: string;
  user: { id: string; email: string; role: string };
}

export function saveSession(session: StoredSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession(): StoredSession | null {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as StoredSession) : null;
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
