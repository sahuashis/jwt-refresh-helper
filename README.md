# jwt-refresh-helper

> Auto JWT token refresh for MERN stack — handles token expiry, request queuing, and auto logout.

[![npm version](https://img.shields.io/npm/v/jwt-refresh-helper.svg)](https://www.npmjs.com/package/jwt-refresh-helper)
[![license](https://img.shields.io/npm/l/jwt-refresh-helper.svg)](LICENSE)

---

## 😤 Problem

In most MERN applications, developers end up writing the same JWT refresh logic repeatedly:

// Token expired? → 401 error
// Refresh token manually
// Retry request
// Handle logout

This creates a lot of boilerplate code and increases maintenance effort.

## ✅ Solution

`jwt-refresh-helper` automatically:

-Refreshes expired access tokens
-Queues pending requests during token refresh
-Retries failed requests automatically
-Logs out users when refresh token validation fails

## 📦 Installation

```bash
npm install jwt-refresh-helper axios
```

---

## 🚀 Quick Start

### 1.Create Auth Client (axios wrapper)

```js
import { createAuthClient } from "jwt-refresh-helper";

const api = createAuthClient({
  baseURL: "https://api.yourapp.com",
  refreshEndpoint: "/auth/refresh",
  onLogout: () => {
    window.location.href = "/login";
  },
});

// Use it just like a regular Axios instance
const response = await api.get("/user/profile");
```

### 2. Login ke waqt tokens save karo

```js
import { saveTokens } from "jwt-refresh-helper";

// After the login API call
const { accessToken, refreshToken } = await loginAPI(email, password);

saveTokens(accessToken, refreshToken, {
  tokenKey: "accessToken",
  refreshKey: "refreshToken",
  storage: "localStorage",
});
```

### 3. React Hook — `useAuth`

```jsx
import { useAuth } from "jwt-refresh-helper";

function App() {
  const { login, logout, isAuthenticated, user } = useAuth();

  const handleLogin = async () => {
    const data = await loginAPI(email, password);
    login(data.accessToken, data.refreshToken, data.user);
  };

  return (
    <div>
      {isAuthenticated ? (
        <>
          <p>Welcome!</p>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}
```

---

## ⚙️ Configuration Options

### `createAuthClient(config)`

| Option            | Type                                             | Default          | Description                        |
| ----------------- | ------------------------------------------------ | ---------------- | ---------------------------------- |
| `baseURL`         | `string`                                         | required         | Backend URL                        |
| `refreshEndpoint` | `string`                                         | required         | Refresh token endpoint             |
| `tokenKey`        | `string`                                         | `"accessToken"`  | localStorage key for access token  |
| `refreshKey`      | `string`                                         | `"refreshToken"` | localStorage key for refresh token |
| `storage`         | `"localStorage" \| "sessionStorage" \| "memory"` | `"localStorage"` | Where to store tokens              |
| `onLogout`        | `() => void`                                     | `undefined`      | Called when refresh fails          |
| `refreshHeaders`  | `object`                                         | `{}`             | Extra headers for refresh request  |

---

## 🔄 How It Works

```
API Request 
   ↓ 
Access Token Valid? 
   ↓ 
Yes → Return Response ✅ 
   ↓ 
No (401 Unauthorized) 
   ↓ 
Use Refresh Token 
   ↓ 
Get New Access Token 
   ↓ 
Retry Original Request
    ↓
 User Experience Remains Seamless 🚀
```

---

## 📄 License

MIT © [Ashis Kumar Sahu](https://github.com/sahuashis)
