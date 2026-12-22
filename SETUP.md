# MWU BCE Restaurant - Setup Guide

This guide will help you set up the full-stack restaurant management system with MongoDB, Backend (Express), and Frontend (React + Vite).

## Prerequisites

- Node.js (v18 or higher)
- pnpm (or npm)
- MongoDB Atlas account (already configured)

## Project Structure

```
mwu-bce-restaurant2/
├── backend/           # Express.js API server
│   ├── .env          # Environment variables (DO NOT COMMIT)
│   ├── server.js     # Main server file
│   ├── app.js        # Express app configuration
│   ├── db.js         # MongoDB connection
│   └── package.json  # Backend dependencies
├── frontend/         # React components
├── vite.config.ts    # Vite configuration with proxy
└── package.json      # Frontend dependencies
```

## Setup Instructions

### 1. Install Dependencies

#### Backend Dependencies
```bash
cd backend
npm install
```

#### Frontend Dependencies
```bash
cd ..
npm install
```

### 2. Environment Configuration

The backend `.env` file has been created with your MongoDB credentials:

**Location**: `backend/.env`

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://abdisaawel313_db_user:hXG8vfCTcDGfLwTf@cluster0.pb18gba.mongodb.net/mwu_bce?retryWrites=true&w=majority

# Application Configuration
APP_ORIGIN=http://localhost:8443
PORT=3000
TRUST_LOCAL_PROXY=no
```

⚠️ **IMPORTANT SECURITY NOTES**:
- The `.env` file is already in `.gitignore` and will NOT be committed to Git
- Never share or commit your MongoDB credentials
- For production, use different credentials and environment variables

### 3. Initialize the Database (Optional)

To seed the database with initial data:

```bash
cd backend
npm run seed
```

### 4. Start the Application

You need to run both the backend and frontend servers:

#### Terminal 1 - Start Backend Server
```bash
cd backend
npm run dev
```

The backend will start on `http://127.0.0.1:3000`

#### Terminal 2 - Start Frontend Development Server
```bash
# From the root directory
npm run dev
```

The frontend will start on `http://localhost:8443`

### 5. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:8443
- **Backend API**: http://127.0.0.1:3000/api (proxied through frontend)

## How It Works

### Frontend → Backend Connection

1. **Vite Proxy Configuration**: The `vite.config.ts` includes a proxy that forwards:
   - `/api/*` requests → `http://127.0.0.1:3000`
   - `/media/*` requests → `http://127.0.0.1:3000`

2. **Frontend Service**: `frontend/service.ts` makes API calls to `/api/*` endpoints

3. **Backend Routes**: Express server in `backend/app.js` handles API requests

4. **Database**: MongoDB Atlas stores all data

### API Endpoints

The backend provides the following endpoints:

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/session` - Get current session and data
- `POST /api/favorites` - Toggle favorite items
- `POST /api/checkout` - Create order
- `POST /api/orders/:id/status` - Update order status
- And more...

## Database Configuration

Your MongoDB connection is configured to:
- **Cluster**: cluster0.pb18gba.mongodb.net
- **Database**: mwu_bce
- **User**: abdisaawel313_db_user
- **Connection**: Uses MongoDB Atlas (cloud-hosted)

Collections:
- `users` - User accounts
- `sessions` - User sessions
- `orders` - Customer orders
- `venue` - Restaurant configuration (menu items, categories, tables)
- `photos` - Uploaded images

## Troubleshooting

### Backend won't start
- Check that MongoDB URI is correct in `backend/.env`
- Verify that you have internet connection (MongoDB Atlas is cloud-based)
- Check if port 3000 is already in use

### Frontend can't connect to backend
- Make sure backend is running on port 3000
- Check that `APP_ORIGIN` in backend `.env` matches frontend URL (http://localhost:8443)
- Verify proxy configuration in `vite.config.ts`

### CORS errors
- The backend `APP_ORIGIN` must match the frontend URL
- Backend validates the origin for all POST requests

### Database connection errors
- Verify MongoDB credentials are correct
- Check MongoDB Atlas network access settings (allow your IP)
- Ensure database user has proper permissions

## User Roles

The application supports different user roles:
- **customer** - Can browse menu and place orders
- **waiter** - Can view and manage orders
- **cashier** - Can process payments
- **owner** - Full access to all features including menu management

## Development Scripts

### Backend
```bash
cd backend
npm run dev          # Start the server (alias for start)
npm start            # Start the server
npm run staff        # Create staff accounts
npm run seed         # Seed database with initial data
npm test             # Run tests
npm run test:connection  # Test MongoDB connection
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Production Deployment

For production deployment:

1. Update `backend/.env` with production MongoDB URI
2. Set `APP_ORIGIN` to your production frontend URL
3. Build frontend: `npm run build`
4. The built files will be in `dist/` directory
5. Backend serves the built frontend automatically

## Security Best Practices

✅ **Implemented**:
- Environment variables for sensitive data
- `.env` files in `.gitignore`
- HTTP-only cookies for sessions
- Password hashing with Argon2
- Rate limiting on API endpoints
- CORS protection
- Input validation with Zod

⚠️ **For Production**:
- Use HTTPS
- Set `TRUST_LOCAL_PROXY=yes` only if behind a trusted proxy
- Use strong passwords
- Regular security updates
- Monitor MongoDB access logs

## Support

For issues or questions:
1. Check this setup guide
2. Review the troubleshooting section
3. Check backend logs for error messages
4. Verify all services are running

---

**Last Updated**: December 21, 2026
