"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  clearTokens: () => clearTokens,
  createAuthClient: () => createAuthClient,
  getAccessToken: () => getAccessToken,
  getRefreshToken: () => getRefreshToken,
  saveTokens: () => saveTokens,
  useAuth: () => useAuth
});
module.exports = __toCommonJS(index_exports);

// src/client.ts
var import_axios = __toESM(require("axios"));

// src/storage.ts
var memoryStore = {};
function getStorage(type) {
  if (type === "memory") {
    return {
      getItem: (key) => {
        var _a;
        return (_a = memoryStore[key]) != null ? _a : null;
      },
      setItem: (key, value) => {
        memoryStore[key] = value;
      },
      removeItem: (key) => {
        delete memoryStore[key];
      }
    };
  }
  if (typeof window === "undefined") {
    return {
      getItem: () => null,
      setItem: () => {
      },
      removeItem: () => {
      }
    };
  }
  return type === "localStorage" ? window.localStorage : window.sessionStorage;
}
function saveTokens(accessToken, refreshToken, config) {
  const store = getStorage(config.storage);
  store.setItem(config.tokenKey, accessToken);
  store.setItem(config.refreshKey, refreshToken);
}
function getAccessToken(tokenKey, storage) {
  return getStorage(storage).getItem(tokenKey);
}
function getRefreshToken(refreshKey, storage) {
  return getStorage(storage).getItem(refreshKey);
}
function clearTokens(config) {
  const store = getStorage(config.storage);
  store.removeItem(config.tokenKey);
  store.removeItem(config.refreshKey);
}

// src/client.ts
function createAuthClient(config) {
  const {
    baseURL,
    refreshEndpoint,
    tokenKey = "accessToken",
    refreshKey = "refreshToken",
    storage = "localStorage",
    onLogout,
    refreshHeaders = {}
  } = config;
  const client = import_axios.default.create({ baseURL });
  let isRefreshing = false;
  let waitingQueue = [];
  function processQueue(error, token) {
    waitingQueue.forEach(({ resolve, reject }) => {
      if (error) reject(error);
      else if (token) resolve(token);
    });
    waitingQueue = [];
  }
  client.interceptors.request.use(
    (reqConfig) => {
      const token = getAccessToken(tokenKey, storage);
      if (token && reqConfig.headers) {
        reqConfig.headers["Authorization"] = `Bearer ${token}`;
      }
      return reqConfig;
    },
    (error) => Promise.reject(error)
  );
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      var _a, _b;
      const originalRequest = error.config;
      if (((_a = error.response) == null ? void 0 : _a.status) === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        if (isRefreshing) {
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
          clearTokens({ tokenKey, refreshKey, storage });
          onLogout == null ? void 0 : onLogout();
          return Promise.reject(error);
        }
        try {
          const { data } = await import_axios.default.post(
            `${baseURL}${refreshEndpoint}`,
            { refreshToken: storedRefreshToken },
            { headers: refreshHeaders }
          );
          const newAccessToken = data.accessToken;
          const newRefreshToken = (_b = data.refreshToken) != null ? _b : storedRefreshToken;
          saveTokens(newAccessToken, newRefreshToken, {
            tokenKey,
            refreshKey,
            storage
          });
          processQueue(null, newAccessToken);
          if (originalRequest.headers) {
            originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
          }
          return client(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          clearTokens({ tokenKey, refreshKey, storage });
          onLogout == null ? void 0 : onLogout();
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

// src/useAuth.ts
var import_react = require("react");
function useAuth(options = {}) {
  const {
    tokenKey = "accessToken",
    refreshKey = "refreshToken",
    storage = "localStorage"
  } = options;
  const [user, setUser] = (0, import_react.useState)(null);
  const [accessToken, setAccessToken] = (0, import_react.useState)(
    () => getAccessToken(tokenKey, storage)
  );
  const login = (0, import_react.useCallback)(
    (newAccessToken, newRefreshToken, userData) => {
      saveTokens(newAccessToken, newRefreshToken, { tokenKey, refreshKey, storage });
      setAccessToken(newAccessToken);
      if (userData) setUser(userData);
    },
    [tokenKey, refreshKey, storage]
  );
  const logout = (0, import_react.useCallback)(() => {
    clearTokens({ tokenKey, refreshKey, storage });
    setAccessToken(null);
    setUser(null);
  }, [tokenKey, refreshKey, storage]);
  return {
    login,
    logout,
    isAuthenticated: !!accessToken,
    user,
    accessToken
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearTokens,
  createAuthClient,
  getAccessToken,
  getRefreshToken,
  saveTokens,
  useAuth
});
