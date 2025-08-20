# HMS - Hospital Management System Deployment Script
# PowerShell Version

Write-Host "================================================" -ForegroundColor Green
Write-Host "       HMS - Hospital Management System" -ForegroundColor Green
Write-Host "            Local Deployment Script" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""

Write-Host "[INFO] Starting HMS deployment..." -ForegroundColor Yellow
Write-Host ""

# Check Node.js
Write-Host "[1/3] Checking Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js is ready: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js not found! Please install Node.js" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit
}
Write-Host ""

# Check npm
Write-Host "[2/3] Checking npm..." -ForegroundColor Cyan
try {
    $npmVersion = npm --version
    Write-Host "[OK] npm is ready: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] npm not found!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit
}
Write-Host ""

# Check dependencies
Write-Host "[3/3] Installing dependencies (if needed)..." -ForegroundColor Cyan
if (!(Test-Path "node_modules")) {
    Write-Host "[INFO] Installing dependencies..." -ForegroundColor Yellow
    npm install
}
Write-Host "[OK] Dependencies ready" -ForegroundColor Green
Write-Host ""

Write-Host "================================================" -ForegroundColor Green
Write-Host "            STARTING HMS SERVER" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Your HMS application will be available at:" -ForegroundColor White
Write-Host ""
Write-Host "   Frontend:  http://localhost:5173" -ForegroundColor Magenta
Write-Host "   Backend:   http://localhost:5000" -ForegroundColor Magenta
Write-Host ""
Write-Host "[INFO] Starting server... (Press Ctrl+C to stop)" -ForegroundColor Yellow
Write-Host ""

# Wait a moment then open browser
Start-Sleep -Seconds 2
Start-Process "http://localhost:5173"

# Start the development server
npm run dev

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "             SERVER STOPPED" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Thank you for using HMS!" -ForegroundColor Yellow
Read-Host "Press Enter to exit"
