# Lingua Leap Development Startup Script
# This script starts both frontend and backend services

$PROJECT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $PROJECT_DIR

Write-Host ""
Write-Host "==========================================="
Write-Host "  Lingua Leap Development Environment"
Write-Host "==========================================="
Write-Host ""

# Check virtual environment
if (-not (Test-Path ".\.venv")) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv .venv
}

# Check frontend dependencies
if (-not (Test-Path ".\node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
}

# Check backend dependencies
Write-Host ""
Write-Host "Checking backend dependencies..." -ForegroundColor Yellow
$pythonExe = ".\.venv\Scripts\python.exe"
if (Test-Path $pythonExe) {
    $flaskCheck = & $pythonExe -c "import flask" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
        & $pythonExe -m pip install -q flask flask-cors flask-sqlalchemy python-dotenv sqlalchemy-utils werkzeug edge-tts black mypy
    }
}

# Start backend service
Write-Host ""
Write-Host "==========================================="
Write-Host "  [1/2] Starting Backend (Flask)..."
Write-Host "==========================================="
Write-Host "Backend URL: http://localhost:5000"
Write-Host ""

$backendScript = {
    Set-Location $using:PROJECT_DIR\backend
    & "..\\.venv\Scripts\python.exe" app.py
}
Start-Process pwsh -ArgumentList "-NoExit", "-Command", $backendScript -WindowTitle "Backend (Flask)"

# Wait for backend to start
Start-Sleep -Seconds 3

# Start frontend service
Write-Host ""
Write-Host "==========================================="
Write-Host "  [2/2] Starting Frontend (Vite)..."
Write-Host "==========================================="
Write-Host "Frontend URL: http://localhost:8080"
Write-Host ""

$frontendScript = {
    Set-Location $using:PROJECT_DIR
    npm run dev
}
Start-Process pwsh -ArgumentList "-NoExit", "-Command", $frontendScript -WindowTitle "Frontend (Vite)"

Write-Host ""
Write-Host "==========================================="
Write-Host "  Startup Complete!"
Write-Host "==========================================="
Write-Host ""
Write-Host "Frontend: http://localhost:8080" -ForegroundColor Green
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Green
Write-Host ""
Write-Host "Note: Services are running in separate windows" -ForegroundColor Yellow
Write-Host "      Closing this window will not stop services" -ForegroundColor Yellow
Write-Host ""
