import { AxiosInstance } from 'axios';

type StorageType = "localStorage" | "sessionStorage" | "memory";
declare function saveTokens(accessToken: string, refreshToken: string, config: {
    tokenKey: string;
    refreshKey: string;
    storage: StorageType;
}): void;
declare function getAccessToken(tokenKey: string, storage: StorageType): string | null;
declare function getRefreshToken(refreshKey: string, storage: StorageType): string | null;
declare function clearTokens(config: {
    tokenKey: string;
    refreshKey: string;
    storage: StorageType;
}): void;

interface AuthClientConfig {
    /** Your backend base URL. Example: "https://api.myapp.com" */
    baseURL: string;
    /** Endpoint to get new access token. Example: "/auth/refresh" */
    refreshEndpoint: string;
    /** Key name for access token in storage. Default: "accessToken" */
    tokenKey?: string;
    /** Key name for refresh token in storage. Default: "refreshToken" */
    refreshKey?: string;
    /** Where to store tokens. Default: "localStorage" */
    storage?: StorageType;
    /** Called when refresh fails (user should be logged out) */
    onLogout?: () => void;
    /** Extra headers for refresh request */
    refreshHeaders?: Record<string, string>;
}
declare function createAuthClient(config: AuthClientConfig): AxiosInstance;

interface User {
    [key: string]: unknown;
}
interface UseAuthOptions {
    tokenKey?: string;
    refreshKey?: string;
    storage?: StorageType;
}
interface UseAuthReturn {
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
declare function useAuth(options?: UseAuthOptions): UseAuthReturn;

export { type AuthClientConfig, type StorageType, type UseAuthOptions, type UseAuthReturn, type User, clearTokens, createAuthClient, getAccessToken, getRefreshToken, saveTokens, useAuth };
