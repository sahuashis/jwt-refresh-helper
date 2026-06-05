// Token storage - localStorage ya sessionStorage mein save karo
export type StorageType = "localStorage" | "sessionStorage" | "memory";

// In-memory fallback (SSR ke liye)
const memoryStore: Record<string, string> = {};

export function getStorage(type: StorageType) {
  if (type === "memory") {
    return {
      getItem: (key: string) => memoryStore[key] ?? null,
      setItem: (key: string, value: string) => { memoryStore[key] = value; },
      removeItem: (key: string) => { delete memoryStore[key]; },
    };
  }

  // Browser environment check
  if (typeof window === "undefined") {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }

  return type === "localStorage" ? window.localStorage : window.sessionStorage;
}

export function saveTokens(
  accessToken: string,
  refreshToken: string,
  config: { tokenKey: string; refreshKey: string; storage: StorageType }
) {
  const store = getStorage(config.storage);
  store.setItem(config.tokenKey, accessToken);
  store.setItem(config.refreshKey, refreshToken);
}

export function getAccessToken(tokenKey: string, storage: StorageType): string | null {
  return getStorage(storage).getItem(tokenKey);
}

export function getRefreshToken(refreshKey: string, storage: StorageType): string | null {
  return getStorage(storage).getItem(refreshKey);
}

export function clearTokens(
  config: { tokenKey: string; refreshKey: string; storage: StorageType }
) {
  const store = getStorage(config.storage);
  store.removeItem(config.tokenKey);
  store.removeItem(config.refreshKey);
}
