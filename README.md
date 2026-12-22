# MWU BCE Restaurant Management System

A full-stack restaurant management system built with React, Express, and MongoDB. Features include menu management, order processing, table management, and multi-role user access.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm (comes with Node.js)
- Internet connection (for MongoDB Atlas)

### Installation & Setup

1. **Clone/Navigate to the project**
   ```bash
   cd mwu-bce-restaurant2
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   cd ..
   ```

3. **Environment Setup**
   
   The backend `.env` file is already configured with your MongoDB credentials. ✅
   
   Location: `backend/.env`

4. **Start Development Servers**

   **Option A - Using the startup script (Recommended for Windows):**
   ```bash
   # Windows
   start-dev.bat
   
   # Linux/Mac
   chmod +x start-dev.sh
   ./start-dev.sh
   ```

   **Option B - Manual start (Two terminals):**
   
   Terminal 1 - Backend:
   ```bash
   cd backend
   npm run dev
   ```
   
   Terminal 2 - Frontend:
   ```bash
   npm run dev
   ```

5. **Access the Application**
   
   Open your browser: **http://localhost:8443**

## 📚 Documentation

For detailed setup instructions, troubleshooting, and architecture overview, see [SETUP.md](./SETUP.md)

## 🏗️ Architecture

```
┌─────────────────┐
│   Frontend      │  Vite + React (Port 8443)
│  (React + Vite) │  - User Interface
└────────┬────────┘  - Menu browsing
         │           - Order management
         │ /api/*    - Authentication
         │           
┌────────▼────────┐
│   Backend       │  Express.js (Port 3000)
│  (Express API)  │  - REST API
└────────┬────────┘  - Business logic
         │           - Authentication
         │ MongoDB   - File uploads
         │           
┌────────▼────────┐
│   Database      │  MongoDB Atlas (Cloud)
│ (MongoDB Atlas) │  - User data
└─────────────────┘  - Orders
                     - Menu items
                     - Sessions
```

## ✨ Features

### Customer Features
- 🍽️ Browse menu with images
- 📱 Responsive design
- ⭐ Favorite items
- 🛒 Cart management
- 📝 Order placement
- 📊 Order tracking

### Staff Features (Waiter/Cashier)
- 📋 View all orders
- ✅ Update order status
- 🍴 Mark orders ready/served
- 💰 Process payments
- 📱 Real-time updates

### Owner Features
- 🎛️ Full menu management
- ➕ Add/edit/delete items
- 📂 Category management
- 🖼️ Image uploads
- 📊 View all orders
- 👥 Staff management

## 🔐 Security

- ✅ Environment variables for credentials (`.env` not committed)
- ✅ Password hashing with Argon2
- ✅ HTTP-only cookies for sessions
- ✅ CORS protection
- ✅ Rate limiting on API endpoints
- ✅ Input validation with Zod
- ✅ SQL injection protection (MongoDB parameterized queries)

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **React Router 7** - Routing
- **Vite 8** - Build tool & dev server
- **Tailwind CSS 4** - Styling
- **TypeScript** - Type safety
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express 5** - Web framework
- **MongoDB** - Database
- **Argon2** - Password hashing
- **Zod** - Validation
- **Helmet** - Security headers
- **Sharp** - Image processing

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Session & Data
- `GET /api/session` - Get current session, menu, orders

### Menu Management (Owner only)
- `POST /api/menu` - Create/update menu item
- `POST /api/menu/delete` - Delete menu item
- `POST /api/categories` - Create/update category
- `POST /api/categories/delete` - Delete category

### Orders
- `POST /api/checkout` - Create order
- `POST /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/details` - Update order details

### Other
- `POST /api/favorites` - Toggle favorite item
- `POST /api/tables` - Manage tables
- `GET /media/:id` - Get uploaded image

## 🔧 Development

### Project Structure
```
mwu-bce-restaurant2/
├── backend/              # Express.js backend
│   ├── .env             # Environment variables (DO NOT COMMIT)
│   ├── app.js           # Express app setup
│   ├── server.js        # Server entry point
│   ├── db.js            # MongoDB connection
│   ├── operations.js    # Business logic
│   └── package.json     # Backend dependencies
├── frontend/            # React components
│   ├── App.tsx          # Main app component
│   ├── service.ts       # API service layer
│   ├── state.tsx        # State management
│   └── [components].tsx # UI components
├── public/              # Static assets
├── vite.config.ts       # Vite configuration
├── package.json         # Frontend dependencies
├── SETUP.md            # Detailed setup guide
└── README.md           # This file
```

### Available Scripts

```bash
# Frontend
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build

# Backend
cd backend
npm run dev        # Start backend server
npm run seed       # Seed database
npm run staff      # Create staff accounts
npm test           # Run tests
```

## 🐛 Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check MongoDB credentials in `backend/.env`
   - Verify internet connection
   - Check if port 3000 is available

2. **Frontend can't connect to backend**
   - Ensure backend is running on port 3000
   - Check `APP_ORIGIN` in `backend/.env` matches `http://localhost:8443`

3. **CORS errors**
   - Verify `APP_ORIGIN` in backend `.env` file
   - Check Vite proxy configuration

For more troubleshooting help, see [SETUP.md](./SETUP.md)

## 📄 License

Private project - All rights reserved

## 👨‍💻 Development

This project was built for MWU BCE as a restaurant management system.

---

**Need Help?** Check [SETUP.md](./SETUP.md) for detailed documentation.
