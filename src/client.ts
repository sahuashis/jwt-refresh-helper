import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import {
  StorageType,
  saveTokens,
  getAccessToken,
  getRefreshToken,
  clearTokens,
} from "./storage";

export interface AuthClientConfig {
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

export function createAuthClient(config: AuthClientConfig): AxiosInstance {
  const {
    baseURL,
    refreshEndpoint,
    tokenKey = "accessToken",
    refreshKey = "refreshToken",
    storage = "localStorage",
    onLogout,
    refreshHeaders = {},
  } = config;

  const client = axios.create({ baseURL });

  // Track if refresh is already happening
  let isRefreshing = false;

  // Queue of requests waiting for new token
  let waitingQueue: Array<{
    resolve: (token: string) => void;
    reject: (err: unknown) => void;
  }> = [];

  // Process queue after refresh
  function processQueue(error: unknown, token: string | null) {
    waitingQueue.forEach(({ resolve, reject }) => {
      if (error) reject(error);
      else if (token) resolve(token);
    });
    waitingQueue = [];
  }

  // REQUEST INTERCEPTOR — Har request mein token lagao automatically
  client.interceptors.request.use(
    (reqConfig: InternalAxiosRequestConfig) => {
      const token = getAccessToken(tokenKey, storage);
      if (token && reqConfig.headers) {
        reqConfig.headers["Authorization"] = `Bearer ${token}`;
      }
      return reqConfig;
    },
    (error) => Promise.reject(error)
  );

  // RESPONSE INTERCEPTOR — 401 aaye to automatically refresh karo
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as AxiosRequestConfig & {
        _retry?: boolean;
      };

      // 401 = token expired, aur pehle retry nahi hua
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        if (isRefreshing) {
          // Refresh chal raha hai — queue mein wait karo
          return new Promise((resolve, reject) => {
            waitingQueue.push({ resolve, reject });
          }).then((newToken) => {
            if (originalRequest.headers) {
              originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
            }
            return client(originalRequest);
          });
        }

        isRefreshing = true;
        const storedRefreshToken = getRefreshToken(refreshKey, storage);

        if (!storedRefreshToken) {
          // Refresh token nahi hai — logout
          clearTokens({ tokenKey, refreshKey, storage });
          onLogout?.();
          return Promise.reject(error);
        }

        try {
          // Naya token lo
          const { data } = await axios.post(
            `${baseURL}${refreshEndpoint}`,
            { refreshToken: storedRefreshToken },
            { headers: refreshHeaders }
          );

          const newAccessToken: string = data.accessToken;
          const newRefreshToken: string = data.refreshToken ?? storedRefreshToken;

          // Naya token save karo
          saveTokens(newAccessToken, newRefreshToken, {
            tokenKey,
            refreshKey,
            storage,
          });

          // Queue mein sabko naya token do
          processQueue(null, newAccessToken);

          // Original request retry karo
          if (originalRequest.headers) {
            originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
          }
          return client(originalRequest);
        } catch (refreshError) {
          // Refresh bhi fail hua — logout karo
          processQueue(refreshError, null);
          clearTokens({ tokenKey, refreshKey, storage });
          onLogout?.();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
}
