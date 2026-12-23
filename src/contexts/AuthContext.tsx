'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import { authApi } from '@/lib/api';
import {
  clearTokens,
  getRefreshToken as readRefreshToken,
  getToken as readAccessToken,
  setAccessToken,
  setRefreshToken as persistRefreshToken,
  setTokens,
} from '@/lib/tokenStore';

interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  balance: string;
  is_verified: boolean;
  date_joined: string;
  api_key: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionExpired: boolean;
  closeSessionExpired: () => void;
  login: (loginIdentifier: string, password: string, remember?: boolean) => Promise<{ success: boolean; error?: string }>;
  register: (data: { email: string; username: string; password: string; password2: string; first_name?: string; last_name?: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Refresh the access token 5 minutes before the 30-minute expiry
const REFRESH_INTERVAL_MS = 25 * 60 * 1000; // 25 minutes

// Sign out after 60 minutes of total user inactivity
const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshTokenState, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Ref to hold the refresh timer so it can be cleared on logout/unmount
  const refreshTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Ref for the 60-minute inactivity timer
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const stopRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const handleLogoutCleanup = useCallback(() => {
    stopRefreshTimer();
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    setUser(null);
    setToken(null);
    setRefreshToken(null);
    clearTokens();
  }, [stopRefreshTimer]);

  const handleSessionTimeout = useCallback(() => {
    handleLogoutCleanup();
    setSessionExpired(true);
  }, [handleLogoutCleanup]);

  const closeSessionExpired = () => {
    setSessionExpired(false);
  };

  // ── Inactivity Tracker ────────────────────────────────────────────────────

  const resetInactivityTimer = useCallback(() => {
    if (!user) return;
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = setTimeout(() => {
      handleSessionTimeout();
    }, INACTIVITY_TIMEOUT_MS);
  }, [user, handleSessionTimeout]);

  useEffect(() => {
    if (!user) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      return;
    }

    resetInactivityTimer();

    // Throttled activity listener for mouse, keyboard, touch, scroll
    let lastActivity = Date.now();
    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivity > 2000) {
        lastActivity = now;
        resetInactivityTimer();
      }
    };

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }));

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
    };
  }, [user, resetInactivityTimer]);

  // ── Global API Event Listeners (Token Refreshed & Session Expired) ────────
  useEffect(() => {
    const handleTokenRefreshed = (e: Event) => {
      const custom = e as CustomEvent<{ access: string }>;
      if (custom.detail?.access) {
        setToken(custom.detail.access);
      }
    };

    const handleSessionExpiredEvent = () => {
      handleSessionTimeout();
    };

    window.addEventListener('caryvn_token_refreshed', handleTokenRefreshed);
    window.addEventListener('caryvn_session_expired', handleSessionExpiredEvent);

    return () => {
      window.removeEventListener('caryvn_token_refreshed', handleTokenRefreshed);
      window.removeEventListener('caryvn_session_expired', handleSessionExpiredEvent);
    };
  }, [handleSessionTimeout]);

  /**
   * Silently exchange the stored refresh token for a new access token.
   * Called proactively every 25 minutes so API calls never hit an expired token.
   */
  const silentRefresh = useCallback(async () => {
    const storedRefresh = readRefreshToken();
    if (!storedRefresh) {
      stopRefreshTimer();
      return;
    }
    try {
      const result = await authApi.refreshToken(storedRefresh);
      if (result.data) {
        const { access, refresh } = result.data as { access: string; refresh?: string };
        setToken(access);
        setAccessToken(access);
        // Django rotates refresh tokens — update if a new one was returned
        if (refresh) {
          setRefreshToken(refresh);
          persistRefreshToken(refresh);
        }
      } else {
        // Refresh token is invalid / blacklisted — force logout & notify
        handleSessionTimeout();
      }
    } catch {
      // Network error — don't log out, just let the next interval try again
    }
  }, [handleSessionTimeout, stopRefreshTimer]);

  /**
   * Start the proactive refresh timer.
   * Always clears any existing timer first to avoid duplicates.
   */
  const startRefreshTimer = useCallback(() => {
    stopRefreshTimer();
    refreshTimerRef.current = setInterval(silentRefresh, REFRESH_INTERVAL_MS);
  }, [silentRefresh, stopRefreshTimer]);

  // ── Auth state bootstrap ─────────────────────────────────────────────────

  // Initialize auth state from storage on first mount (local or per-tab session)
  useEffect(() => {
    const storedToken = readAccessToken();
    const storedRefresh = readRefreshToken();

    if (storedToken && storedRefresh) {
      setToken(storedToken);
      setRefreshToken(storedRefresh);
      fetchUser(storedToken, storedRefresh);
    } else {
      setIsLoading(false);
    }

    // Cleanup on unmount
    return () => stopRefreshTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Core functions ────────────────────────────────────────────────────────

  const fetchUser = useCallback(async (accessToken: string, refreshTkn?: string) => {
    try {
      const result = await authApi.getProfile(accessToken);
      if (result.data) {
        setUser(result.data as User);
        // Start the proactive refresh timer once we confirm the user is valid
        startRefreshTimer();
      } else if (result.status === 401) {
        // Access token expired — try to refresh immediately
        const storedRefresh = refreshTkn ?? readRefreshToken();
        if (storedRefresh) {
          const refreshResult = await authApi.refreshToken(storedRefresh);
          if (refreshResult.data) {
            const { access, refresh } = refreshResult.data as { access: string; refresh?: string };
            setToken(access);
            setAccessToken(access);
            if (refresh) {
              setRefreshToken(refresh);
              persistRefreshToken(refresh);
            }
            await fetchUser(access);
            return;
          }
        }
        // Refresh also failed — clean up
        handleLogoutCleanup();
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setIsLoading(false);
    }
  }, [handleLogoutCleanup, startRefreshTimer]);

  const refreshUser = useCallback(async () => {
    if (token) {
      await fetchUser(token);
    }
  }, [token, fetchUser]);

  // ── Public API ────────────────────────────────────────────────────────────

  const login = async (loginIdentifier: string, password: string, remember: boolean = true) => {
    try {
      const result = await authApi.login({ login: loginIdentifier, password });

      if (result.data && (result.status === 200 || result.status === 201)) {
        const data = result.data as { user: User; tokens: { access: string; refresh: string } };
        if (data.tokens?.access) {
          setUser(data.user);
          setToken(data.tokens.access);
          setRefreshToken(data.tokens.refresh);
          setSessionExpired(false);
          setTokens(data.tokens.access, data.tokens.refresh, remember);
          // Start timer fresh on every login
          startRefreshTimer();
          return { success: true };
        }
      }

      return { success: false, error: result.error || 'Login failed' };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const register = async (data: { email: string; username: string; password: string; password2: string; first_name?: string; last_name?: string }) => {
    try {
      const result = await authApi.register(data);

      if (result.data && (result.status === 200 || result.status === 201)) {
        const responseData = result.data as { user: User; tokens: { access: string; refresh: string } };
        if (responseData.tokens?.access) {
          setUser(responseData.user);
          setToken(responseData.tokens.access);
          setRefreshToken(responseData.tokens.refresh);
          setSessionExpired(false);
          setTokens(responseData.tokens.access, responseData.tokens.refresh, true);
          startRefreshTimer();
          return { success: true };
        }
      }

      return { success: false, error: result.error || 'Registration failed' };
    } catch (err) {
      console.error('Registration error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = async () => {
    if (refreshTokenState && token) {
      await authApi.logout(refreshTokenState, token);
    }
    handleLogoutCleanup();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        refreshToken: refreshTokenState,
        isLoading,
        isAuthenticated: !!user,
        sessionExpired,
        closeSessionExpired,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
