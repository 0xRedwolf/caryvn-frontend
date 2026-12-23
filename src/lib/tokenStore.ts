/**
 * Token persistence with "Remember this device" support.
 * Remembered sessions live in localStorage; un-remembered ones live in
 * sessionStorage so they disappear when the browser tab closes.
 */

const TOKEN_KEY = 'caryvn_token';
const REFRESH_KEY = 'caryvn_refresh';
const REMEMBER_KEY = 'caryvn_remember';

function safeRead(store: Storage, key: string): string | null {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(store: Storage, key: string, value: string) {
  try {
    store.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

function safeRemove(store: Storage, key: string) {
  try {
    store.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

export function getRemembered(): boolean {
  if (typeof window === 'undefined') return true;
  return safeRead(window.localStorage, REMEMBER_KEY) !== '0';
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  // Persistent storage first, then the per-tab session.
  return safeRead(window.localStorage, TOKEN_KEY) ?? safeRead(window.sessionStorage, TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    safeRead(window.localStorage, REFRESH_KEY) ?? safeRead(window.sessionStorage, REFRESH_KEY)
  );
}

export function setTokens(access: string, refresh: string, remember: boolean) {
  if (typeof window === 'undefined') return;
  const target = remember ? window.localStorage : window.sessionStorage;
  const other = remember ? window.sessionStorage : window.localStorage;
  safeRemove(other, TOKEN_KEY);
  safeRemove(other, REFRESH_KEY);
  safeWrite(window.localStorage, REMEMBER_KEY, remember ? '1' : '0');
  safeWrite(target, TOKEN_KEY, access);
  safeWrite(target, REFRESH_KEY, refresh);
}

/** Update only the stored access token (keeps the existing storage location). */
export function setAccessToken(access: string) {
  if (typeof window === 'undefined') return;
  const target = safeRead(window.localStorage, TOKEN_KEY) !== null ? window.localStorage : window.sessionStorage;
  safeWrite(target, TOKEN_KEY, access);
}

/** Update only the stored refresh token (keeps the existing storage location). */
export function setRefreshToken(refresh: string) {
  if (typeof window === 'undefined') return;
  const target = safeRead(window.localStorage, REFRESH_KEY) !== null ? window.localStorage : window.sessionStorage;
  safeWrite(target, REFRESH_KEY, refresh);
}

export function clearTokens() {
  if (typeof window === 'undefined') return;
  [window.localStorage, window.sessionStorage].forEach((store) => {
    safeRemove(store, TOKEN_KEY);
    safeRemove(store, REFRESH_KEY);
  });
}
