export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
};

export type AuthMode = 'signin' | 'signup';

export type AuthSession = {
  token: string;
  user: AuthUser;
};

const STORAGE_KEY = 'curasync_session';
const AUTH_CHANGE_EVENT = 'curasync:auth-change';

let cachedRaw: string | null = null;
let cachedSession: AuthSession | null = null;

export function getAuthSnapshot(): AuthSession | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) {
    return cachedSession;
  }

  cachedRaw = raw;
  if (!raw) {
    cachedSession = null;
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AuthSession;
    cachedSession = parsed.token && parsed.user ? parsed : null;
  } catch {
    cachedSession = null;
  }

  return cachedSession;
}

export function getServerAuthSnapshot(): AuthSession | null {
  return null;
}

export function subscribeToAuth(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

export function saveAuthSession(session: AuthSession) {
  const raw = JSON.stringify(session);
  window.localStorage.setItem(STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedSession = session;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAuthSession() {
  window.localStorage.removeItem(STORAGE_KEY);
  cachedRaw = null;
  cachedSession = null;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}
