@echo off
REM ============================================================================
REM  HMS - Hospital Management System Local Deployment Script
REM ============================================================================
REM  This script automates the local deployment process for the HMS project.
REM  It checks for dependencies, installs packages, and starts the fullstack
REM  development server (frontend + backend integrated).
REM ============================================================================

REM --- Configuration ---
REM Set the full path to your project's root directory.
SET "PROJECT_PATH=%~dp0"

REM --- Script Start ---
echo.
echo ###################################################
echo #  HMS - Hospital Management System               #
echo #  Local Deployment Script                        #
echo ###################################################
echo.

REM --- Dependency Checks ---
echo [INFO] Starting HMS deployment...
echo.

echo [1/4] Checking Node.js...
node -v > nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js to continue.
    goto :eof
)
echo [OK] Node.js is ready.
node -v
echo.

echo [2/4] Checking npm...
npm -v > nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed or not in PATH.
    echo Please install npm to continue.
    goto :eof
)
echo [OK] npm is ready.
npm -v
echo.

REM --- Change to project directory ---
echo [3/4] Setting up project directory...
cd /d "%PROJECT_PATH%"
echo [INFO] Working in: %CD%
echo.

REM --- Dependency Installation ---
echo [4/4] Installing dependencies...
if not exist "node_modules" (
    echo [INFO] 'node_modules' not found. Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] 'npm install' failed. Aborting.
        goto :eof
    )
    echo [SUCCESS] Dependencies installed.
) else (
    echo [INFO] Dependencies already installed.
)
echo.

REM --- Server Deployment ---
echo ###################################################
echo #  Starting HMS Fullstack Development Server     #
echo ###################################################
echo.
echo [INFO] Your HMS application will be available at:
echo   Frontend:  http://localhost:5173
echo   Backend:   http://localhost:5000
echo.
echo [INFO] Starting integrated development server...
echo [INFO] This will start both frontend (Vite) and backend (Express) servers
echo.

REM Open browser after a short delay
echo [INFO] Opening browser in 3 seconds...
ping 127.0.0.1 -n 4 > nul
start "HMS_Browser" "http://localhost:5173"

REM Start the integrated development server
echo [INFO] Starting HMS development server...
echo.
npm run dev

REM --- Script End ---
echo.
echo ###################################################
echo #  HMS Server Stopped                             #
echo #  Thank you for using HMS!                       #
echo ###################################################
echo.

:eof
pause
