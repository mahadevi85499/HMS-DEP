@echo off
TITLE HM Hotel Manager - Final Deploy
color 0A

echo.
echo ########################################################
echo #         HM HOTEL MANAGER SYSTEM                     #
echo #          Final Working Version                       #
echo #         Created by Claude Assistant                  #
echo ########################################################
echo.

echo 🏨 Starting Hotel Manager System...
echo.

REM Ensure we're in the right directory
cd /d "%~dp0"

REM Check dependencies
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies!
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed!
) else (
    echo ✅ Dependencies ready!
)

echo.
echo 🌐 Your Hotel Manager will be available at:
echo    ➤ Frontend: http://localhost:5173
echo    ➤ Backend:  http://localhost:5000
echo.
echo 🚀 Starting servers...
echo 🔄 Press Ctrl+C to stop
echo.

REM Open browser after short delay
start /b timeout /t 5 /nobreak >nul && start "" "http://localhost:5173"

REM Start the server directly
echo Starting Hotel Manager backend and frontend...
npm run dev

echo.
echo 🛑 Hotel Manager stopped.
echo 👋 Thank you for using HM Hotel Manager!
echo 🎯 Created by Claude Assistant
echo.
pause
exit /b 0
