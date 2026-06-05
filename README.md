# jwt-refresh-helper

> Auto JWT token refresh for MERN stack — handles token expiry, request queuing, and auto logout.

[![npm version](https://img.shields.io/npm/v/jwt-refresh-helper.svg)](https://www.npmjs.com/package/jwt-refresh-helper)
[![license](https://img.shields.io/npm/l/jwt-refresh-helper.svg)](LICENSE)

---

## 😤 Problem

Har MERN project mein yeh boring code likhna padta hai:

```js
// Token expire hua? → 401 error → User logout 😢
// Manually refresh karo → boilerplate har jagah
```

## ✅ Solution

`jwt-refresh-helper` automatically:
- Access token expire hone pe **naya token lo**
- Refresh hone tak **requests queue** karo
- Refresh bhi fail hua to **auto logout** karo

---

## 📦 Installation

```bash
npm install jwt-refresh-helper axios
```

---

## 🚀 Quick Start

### 1. Auth Client banana (axios wrapper)

```js
import { createAuthClient } from 'jwt-refresh-helper';

const api = createAuthClient({
  baseURL: 'https://api.yourapp.com',
  refreshEndpoint: '/auth/refresh',
  onLogout: () => {
    window.location.href = '/login';
  }
});

// Ab isko normal axios ki tarah use karo
const response = await api.get('/user/profile');
```

### 2. Login ke waqt tokens save karo

```js
import { saveTokens } from 'jwt-refresh-helper';

// Login API call ke baad
const { accessToken, refreshToken } = await loginAPI(email, password);

saveTokens(accessToken, refreshToken, {
  tokenKey: 'accessToken',
  refreshKey: 'refreshToken',
  storage: 'localStorage'
});
```

### 3. React Hook — `useAuth`

```jsx
import { useAuth } from 'jwt-refresh-helper';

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

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `baseURL` | `string` | required | Backend URL |
| `refreshEndpoint` | `string` | required | Refresh token endpoint |
| `tokenKey` | `string` | `"accessToken"` | localStorage key for access token |
| `refreshKey` | `string` | `"refreshToken"` | localStorage key for refresh token |
| `storage` | `"localStorage" \| "sessionStorage" \| "memory"` | `"localStorage"` | Where to store tokens |
| `onLogout` | `() => void` | `undefined` | Called when refresh fails |
| `refreshHeaders` | `object` | `{}` | Extra headers for refresh request |

---

## 🔄 How It Works

```
API call karo
    ↓
Token valid? → Normal response ✅
    ↓
Token expire (401)?
    ↓
Refresh token se naya access token lo
    ↓
Original request automatically retry
    ↓
User ko pata bhi nahi chala! 😎
```

---

## 📄 License

MIT © [Ashis Kumar Sahu](https://github.com/sahuashis)
