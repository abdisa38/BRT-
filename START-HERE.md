# 🚀 START HERE - MWU BCE Restaurant

## ✅ What's Done

Your restaurant app is **completely configured** and ready to run:
- ✅ MongoDB database connected
- ✅ Backend API configured
- ✅ Frontend connected to backend
- ✅ Security configured (credentials hidden)
- ✅ Ready to start!

---

## 🎯 Quick Start (2 Steps)

### Step 1: Run the startup script

**Double-click** `start-dev.bat` file

That's it! The script will:
1. Install all dependencies (npm install)
2. Start backend server (port 3000)
3. Start frontend server (port 8443)
4. Open two terminal windows

### Step 2: Open browser

Go to: **http://localhost:8443**

---

## 📱 Manual Start (If you prefer)

Open **two terminals**:

**Terminal 1:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2:**
```bash
npm install
npm run dev
```

Then open: **http://localhost:8443**

---

## 🧪 Test Connection (Optional)

Want to verify MongoDB is working first?

```bash
cd backend
npm run test:connection
```

Should show: `✅ Connected successfully!`

---

## 👤 Create Your Account

1. Open http://localhost:8443
2. Click "Register"
3. Fill in:
   - Name: Your name
   - Phone: +251912345678 (Ethiopian format)
   - Password: At least 12 characters
4. Done! You're logged in

---

## 👥 Create Staff Accounts (Optional)

For testing owner/waiter/cashier features:

```bash
cd backend
npm run staff
```

Creates:
- **Owner**: +251911111111 / password: `ownerpassword123`
- **Waiter**: +251922222222 / password: `waiterpassword123`  
- **Cashier**: +251933333333 / password: `cashierpassword123`

---

## 📚 More Help

- **Quick Guide**: [QUICKSTART.md](./QUICKSTART.md) - 3 minute setup
- **Full Details**: [SETUP.md](./SETUP.md) - Complete documentation
- **How It Works**: [CONNECTION-GUIDE.md](./CONNECTION-GUIDE.md) - Architecture
- **Overview**: [README.md](./README.md) - Project info

---

## ❓ Problems?

### Backend won't start
```bash
cd backend
npm run test:connection
```

### Can't see the app
- Make sure both terminals are running
- Backend should show: "MWU BCE server ready"
- Frontend should show: "Local: http://localhost:8443"

### Need to stop servers
- Close both terminal windows
- Or press `Ctrl+C` in each terminal

---

## 🎉 You're All Set!

Your restaurant management system is ready to use with:
- 🍽️ Menu browsing
- 🛒 Order placement  
- 📊 Order tracking
- 👥 Multi-role access (Customer, Waiter, Cashier, Owner)
- 🔐 Secure authentication

**Enjoy!** 🎊
