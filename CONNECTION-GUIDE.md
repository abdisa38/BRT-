# Frontend ↔️ Backend ↔️ Database Connection Guide

This document explains exactly how the frontend, backend, and database are connected.

## 🔗 Connection Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        YOUR BROWSER                          │
│                   http://localhost:8443                      │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ User clicks "Login"
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React App)                      │
│                     frontend/service.ts                      │
│                                                              │
│  api.auth('login', { phone, password })                     │
│    └─> fetch('/api/auth/login', ...)                       │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ POST /api/auth/login
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   VITE PROXY (vite.config.ts)                │
│                                                              │
│  Forwards: /api/* → http://127.0.0.1:3000                   │
│  Forwards: /media/* → http://127.0.0.1:3000                 │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Proxied to backend
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (Express Server)                   │
│                      backend/app.js                          │
│                   Port: 3000 (127.0.0.1)                    │
│                                                              │
│  app.post('/api/auth/login', async (req, res) => {         │
│    // 1. Validate phone & password                          │
│    // 2. Query database for user                            │
│    // 3. Verify password with argon2                        │
│    // 4. Create session                                     │
│    // 5. Send response with cookie                          │
│  })                                                          │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ MongoDB query
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                 DATABASE (MongoDB Atlas)                     │
│  mongodb+srv://cluster0.pb18gba.mongodb.net/mwu_bce        │
│                                                              │
│  Collections:                                                │
│  ├─ users        (user accounts)                            │
│  ├─ sessions     (login sessions)                           │
│  ├─ orders       (customer orders)                          │
│  ├─ venue        (menu, categories, tables)                 │
│  └─ photos       (uploaded images)                          │
└─────────────────────────────────────────────────────────────┘
```

## 📋 Configuration Files

### 1. Backend Environment (.env)
**File**: `backend/.env`

```env
# This tells the database where to connect
MONGODB_URI=mongodb+srv://abdisaawel313_db_user:hXG8vfCTcDGfLwTf@cluster0.pb18gba.mongodb.net/mwu_bce?retryWrites=true&w=majority

# This tells the backend what frontend URL to trust
APP_ORIGIN=http://localhost:8443

# This is the port the backend runs on
PORT=3000
```

### 2. Vite Proxy Configuration
**File**: `vite.config.ts` (lines 38-52)

```typescript
server: {
  host: '0.0.0.0',
  port: 8443,
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:3000',  // Forward to backend
      changeOrigin: true,
      secure: false,
    },
    '/media': {
      target: 'http://127.0.0.1:3000',  // Forward to backend
      changeOrigin: true,
      secure: false,
    },
  },
}
```

### 3. Frontend API Service
**File**: `frontend/service.ts`

```typescript
async function request<T>(path: string, data?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, {  // Calls /api/* which gets proxied
    method: data ? "POST" : "GET",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  // ... handle response
}
```

## 🔄 Example: User Login Flow

### Step-by-step:

1. **User enters credentials** in browser at `http://localhost:8443/`

2. **Frontend makes API call**:
   ```typescript
   api.auth('login', { 
     phone: '+251912345678', 
     password: 'userpassword123' 
   })
   ```

3. **Frontend service sends HTTP request**:
   ```
   POST http://localhost:8443/api/auth/login
   Content-Type: application/json
   
   {
     "phone": "+251912345678",
     "password": "userpassword123"
   }
   ```

4. **Vite proxy intercepts** and forwards to:
   ```
   POST http://127.0.0.1:3000/api/auth/login
   ```

5. **Backend receives request**:
   ```javascript
   // backend/app.js
   api.post('/api/auth/login', async (req, res) => {
     const { phone, password } = req.body;
     
     // Query MongoDB
     const user = await users.findOne({ phone });
     
     // Verify password
     const valid = await argon2.verify(user.hash, password);
     
     if (valid) {
       // Create session in MongoDB
       await sessions.insertOne({ ... });
       
       // Send success response with cookie
       res.cookie('mwu', token, { httpOnly: true });
       res.json({});
     }
   });
   ```

6. **Backend queries MongoDB**:
   ```javascript
   // backend/db.js
   const client = new MongoClient(process.env.MONGODB_URI);
   await client.connect();
   const db = client.db("mwu_bce");
   const users = db.collection("users");
   ```

7. **MongoDB returns data** → Backend processes → Sends response

8. **Frontend receives response** and updates UI

## 🔐 Security Layer

### Authentication Flow:
```
1. User logs in → Backend creates session
2. Backend sends HTTP-only cookie to browser
3. Browser automatically includes cookie in all requests
4. Backend middleware checks cookie on each request
5. If valid, attaches user info to req.user
6. Protected routes check req.user before allowing access
```

### CORS Protection:
```javascript
// backend/app.js
api.use((req, res, next) => {
  // Check that requests come from the correct origin
  if (req.get('origin') !== origin) {
    return res.sendStatus(403);
  }
  next();
});
```

## 📊 Data Flow for Common Operations

### Getting Menu Items:
```
Browser → GET /api/session 
       → Vite Proxy 
       → Backend /api/session 
       → MongoDB venue collection
       → Returns: { items, categories, tables, orders, user }
       → Backend sends JSON
       → Frontend updates state
       → UI renders menu
```

### Creating an Order:
```
Browser → POST /api/checkout with order data
       → Vite Proxy
       → Backend /api/checkout
       → Validates user is logged in (req.user)
       → Creates order document in MongoDB
       → Returns order ID
       → Frontend shows success message
```

### Uploading Image (Owner):
```
Browser → POST /api/menu with image data (base64)
       → Vite Proxy
       → Backend /api/menu
       → Checks user.role === "owner"
       → Processes image with Sharp
       → Stores in MongoDB photos collection
       → Updates venue.items with image ID
       → Returns success
```

## 🧪 Testing the Connection

### 1. Test Backend Directly:
```bash
# In browser or curl:
curl http://127.0.0.1:3000/api/session

# Should return JSON with menu items (even without login)
```

### 2. Test Frontend → Backend:
```bash
# Start both servers, then in browser console:
fetch('/api/session').then(r => r.json()).then(console.log)

# Should return the same data (proxied through Vite)
```

### 3. Test Database Connection:
```bash
cd backend
node -e "import('./db.js').then(m => m.connect()).then(() => console.log('✅ Connected')).catch(console.error)"
```

## 🚨 Common Connection Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `ERR_CONNECTION_REFUSED` | Backend not running | Start backend: `cd backend && pnpm start` |
| `CORS error` | Wrong APP_ORIGIN | Check `backend/.env` has `APP_ORIGIN=http://localhost:8443` |
| `502 Bad Gateway` | Backend crashed | Check backend terminal for errors |
| `MongoDB connection timeout` | Internet/credentials | Verify MONGODB_URI and internet connection |
| `401 Unauthorized` | Not logged in | Login first before accessing protected routes |

## 🎯 Key Configuration Points

1. ✅ **Backend .env file** exists with correct MongoDB URI
2. ✅ **APP_ORIGIN** in backend .env matches frontend URL (http://localhost:8443)
3. ✅ **Backend PORT** is 3000
4. ✅ **Frontend port** is 8443 (default from vite.config.ts)
5. ✅ **Vite proxy** forwards `/api/*` to `http://127.0.0.1:3000`
6. ✅ **Frontend service** calls `/api/*` endpoints
7. ✅ **MongoDB database** name is `mwu_bce`

## ✅ Connection Checklist

- [ ] Backend `.env` file exists with MONGODB_URI
- [ ] Backend dependencies installed (`cd backend && pnpm install`)
- [ ] Frontend dependencies installed (`pnpm install`)
- [ ] Backend server running on port 3000
- [ ] Frontend server running on port 8443
- [ ] Can access http://localhost:8443 in browser
- [ ] Browser console shows no CORS errors
- [ ] Can register/login successfully

---

**Everything is now connected! 🎉**

If you have any connection issues, check each layer:
1. Frontend → Check browser console
2. Proxy → Check Vite terminal output
3. Backend → Check backend terminal output
4. Database → Check MongoDB Atlas dashboard
