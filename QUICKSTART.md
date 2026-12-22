# ⚡ Quick Start Guide

**Get your restaurant app running in 3 minutes!**

## ✅ What's Already Done

1. ✅ MongoDB database configured and connected
2. ✅ Backend `.env` file created with your credentials
3. ✅ Vite proxy configured to connect frontend → backend
4. ✅ API key hidden in environment file (not in Git)
5. ✅ Security configured (CORS, authentication, etc.)

## 🚀 Start the Application

### Windows Users (Easiest):

**Double-click** the `start-dev.bat` file, or run:

```cmd
start-dev.bat
```

This will:
- ✅ Check dependencies
- ✅ Start backend on port 3000
- ✅ Start frontend on port 8443
- ✅ Open two terminal windows

**Access your app**: http://localhost:8443

---

### Manual Start (Any OS):

**Terminal 1** - Backend:
```bash
cd backend
npm install  # Only needed first time
npm run dev
```

**Terminal 2** - Frontend:
```bash
npm install  # Only needed first time
npm run dev
```

**Access your app**: http://localhost:8443

---

## 🧪 Test Database Connection (Optional)

Before starting the servers, test if MongoDB is connected:

```bash
cd backend
npm run test:connection
```

Should show:
```
✅ Connected successfully!
✅ Found X collections
✅ All database tests passed!
```

---

## 🎯 First Time Setup

### 1. Register Your Account

1. Go to http://localhost:8443
2. Click "Register" or "Sign Up"
3. Enter:
   - Name: Your name
   - Phone: Ethiopian format (e.g., +251912345678)
   - Password: At least 12 characters

### 2. Create Staff Accounts (Optional)

For testing waiter/cashier/owner features:

```bash
cd backend
pnpm run staff
```

This creates default accounts:
- **Owner**: +251911111111 / password: `ownerpassword123`
- **Waiter**: +251922222222 / password: `waiterpassword123`
- **Cashier**: +251933333333 / password: `cashierpassword123`

### 3. Seed Database with Sample Data (Optional)

```bash
cd backend
pnpm run seed
```

This adds sample menu items and categories.

---

## 📱 Using the Application

### As Customer:
1. Register/Login
2. Browse menu
3. Add items to cart
4. Place order
5. Track order status

### As Owner:
1. Login with owner account
2. Go to "Management" section
3. Add/edit menu items
4. Upload images
5. Manage categories
6. View all orders

### As Waiter:
1. Login with waiter account
2. View orders
3. Update order status (Ready, Served)

### As Cashier:
1. Login with cashier account
2. View orders
3. Mark orders as Paid
4. Process payments

---

## 🛑 Stopping the Servers

### If using start-dev.bat:
- Close both terminal windows

### If manual start:
- Press `Ctrl+C` in each terminal

---

## 📁 Important Files

| File | Purpose | Edit? |
|------|---------|-------|
| `backend/.env` | MongoDB credentials & config | ✅ Yes (already done) |
| `backend/server.js` | Backend entry point | ❌ No |
| `vite.config.ts` | Frontend proxy config | ✅ Done |
| `frontend/service.ts` | API calls | ❌ No |

---

## 🔧 Configuration Summary

### Your Current Setup:

```
Frontend URL:    http://localhost:8443
Backend URL:     http://127.0.0.1:3000
Database:        MongoDB Atlas (cluster0.pb18gba.mongodb.net)
Database Name:   mwu_bce
Proxy:          /api/* → Backend
                /media/* → Backend
```

### Environment Variables (backend/.env):
```env
MONGODB_URI=mongodb+srv://[hidden]@cluster0.pb18gba.mongodb.net/mwu_bce
APP_ORIGIN=http://localhost:8443
PORT=3000
```

---

## ❓ Troubleshooting

### "Backend won't start"
```bash
cd backend
pnpm run test:connection  # Test MongoDB first
```

### "Can't connect to frontend"
Check that both servers are running:
- Backend: Should show "MWU BCE server ready"
- Frontend: Should show "Local: http://localhost:8443"

### "CORS Error"
- Make sure `APP_ORIGIN` in `backend/.env` is `http://localhost:8443`
- Restart backend server after changing .env

### "MongoDB connection failed"
1. Check internet connection
2. Verify credentials in `backend/.env`
3. Check MongoDB Atlas network access settings

---

## 📚 More Documentation

- **Full Setup Guide**: [SETUP.md](./SETUP.md)
- **Connection Details**: [CONNECTION-GUIDE.md](./CONNECTION-GUIDE.md)
- **Project Overview**: [README.md](./README.md)

---

## ✅ Success Checklist

- [ ] Backend starts without errors
- [ ] Frontend opens in browser
- [ ] Can register new account
- [ ] Can login
- [ ] Can browse menu
- [ ] Can add items to cart
- [ ] Can place order

**All checked?** 🎉 **You're all set!**

---

## 🆘 Need Help?

1. Check terminal outputs for error messages
2. Review [CONNECTION-GUIDE.md](./CONNECTION-GUIDE.md)
3. Test connection: `cd backend && pnpm run test:connection`
4. Check MongoDB Atlas dashboard for database status

---

**Last Updated**: December 21, 2026
