@echo off
REM MWU BCE Restaurant - Development Startup Script (Windows)
REM This script installs dependencies and starts both servers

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

echo 📦 Installing dependencies...
echo.

REM Install backend dependencies
echo [1/2] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

REM Install frontend dependencies
echo [2/2] Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed!
echo.

echo 🔧 Starting backend server on http://127.0.0.1:3000...
start "MWU Backend Server" cmd /k "cd backend && npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

echo 🎨 Starting frontend server on http://localhost:8443...
start "MWU Frontend Server" cmd /k "npm run dev"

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
