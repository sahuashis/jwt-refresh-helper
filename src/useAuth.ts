import { useState, useCallback } from "react";
import { StorageType, saveTokens, clearTokens, getAccessToken } from "./storage";

export interface User {
  [key: string]: unknown;
}

export interface UseAuthOptions {
  tokenKey?: string;
  refreshKey?: string;
  storage?: StorageType;
}

export interface UseAuthReturn {
  /** Login karo — tokens save ho jayenge */
  login: (accessToken: string, refreshToken: string, userData?: User) => void;

  /** Logout karo — tokens clear ho jayenge */
  logout: () => void;

  /** User logged in hai ya nahi */
  isAuthenticated: boolean;

  /** Current user data */
  user: User | null;

  /** Current access token */
  accessToken: string | null;
}

/**
 * React hook for JWT auth management
 *
 * @example
 * const { login, logout, isAuthenticated, user } = useAuth();
 */
export function useAuth(options: UseAuthOptions = {}): UseAuthReturn {
  const {
    tokenKey = "accessToken",
    refreshKey = "refreshToken",
    storage = "localStorage",
  } = options;

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    () => getAccessToken(tokenKey, storage)
  );

  const login = useCallback(
    (newAccessToken: string, newRefreshToken: string, userData?: User) => {
      saveTokens(newAccessToken, newRefreshToken, { tokenKey, refreshKey, storage });
      setAccessToken(newAccessToken);
      if (userData) setUser(userData);
    },
    [tokenKey, refreshKey, storage]
  );

  const logout = useCallback(() => {
    clearTokens({ tokenKey, refreshKey, storage });
    setAccessToken(null);
    setUser(null);
  }, [tokenKey, refreshKey, storage]);

  return {
    login,
    logout,
    isAuthenticated: !!accessToken,
    user,
    accessToken,
  };
}
