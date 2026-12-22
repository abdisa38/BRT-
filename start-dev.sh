#!/bin/bash

# MWU BCE Restaurant - Development Startup Script
# This script installs dependencies and starts both servers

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

echo "📦 Installing dependencies..."
echo ""

# Install backend dependencies
echo "[1/2] Installing backend dependencies..."
cd backend && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi
cd ..

# Install frontend dependencies
echo "[2/2] Installing frontend dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "✅ Dependencies installed!"
echo ""

# Start backend server
echo "🔧 Starting backend server on http://127.0.0.1:3000..."
cd backend && npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend server
echo "🎨 Starting frontend server on http://localhost:8443..."
npm run dev &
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
