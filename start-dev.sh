#!/bin/bash

# MWU BCE Restaurant - Development Startup Script
# This script starts both backend and frontend servers

echo "🚀 Starting MWU BCE Restaurant Development Servers..."
echo ""

# Check if .env exists in backend
if [ ! -f "backend/.env" ]; then
    echo "❌ Error: backend/.env file not found!"
    echo "Please create backend/.env with your MongoDB credentials"
    exit 1
fi

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $(jobs -p) 2>/dev/null
    exit
}

# Set up trap to catch Ctrl+C and cleanup
trap cleanup SIGINT SIGTERM

echo "📦 Checking dependencies..."

# Check backend dependencies
if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend && pnpm install && cd ..
fi

# Check frontend dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    pnpm install
fi

echo ""
echo "✅ Dependencies ready!"
echo ""

# Start backend server
echo "🔧 Starting backend server on http://127.0.0.1:3000..."
cd backend && pnpm start &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 2

# Start frontend server
echo "🎨 Starting frontend server on http://localhost:8443..."
pnpm dev &
FRONTEND_PID=$!

echo ""
echo "✅ Servers started!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🌐 Frontend: http://localhost:8443"
echo "  ⚙️  Backend:  http://127.0.0.1:3000"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Wait for all background processes
wait
