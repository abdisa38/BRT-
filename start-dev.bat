@echo off
REM MWU BCE Restaurant - Development Startup Script (Windows)
REM This script starts both backend and frontend servers

echo.
echo 🚀 Starting MWU BCE Restaurant Development Servers...
echo.

REM Check if .env exists in backend
if not exist "backend\.env" (
    echo ❌ Error: backend\.env file not found!
    echo Please create backend\.env with your MongoDB credentials
    pause
    exit /b 1
)

echo 📦 Checking dependencies...

REM Check backend dependencies
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call pnpm install
    cd ..
)

REM Check frontend dependencies
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call pnpm install
)

echo.
echo ✅ Dependencies ready!
echo.

echo 🔧 Starting backend server on http://127.0.0.1:3000...
start "MWU Backend Server" cmd /k "cd backend && pnpm start"

REM Wait a moment for backend to start
timeout /t 2 /nobreak >nul

echo 🎨 Starting frontend server on http://localhost:8443...
start "MWU Frontend Server" cmd /k "pnpm dev"

echo.
echo ✅ Servers started!
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo   🌐 Frontend: http://localhost:8443
echo   ⚙️  Backend:  http://127.0.0.1:3000
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo Two terminal windows have been opened.
echo Close both terminal windows to stop the servers.
echo.
pause
