@echo off
REM Lingua Leap Development Startup Script
REM This script starts both frontend and backend services


echo.
echo ===========================================
echo  Lingua Leap Development Environment
echo ===========================================
echo.

REM Get project root directory
set PROJECT_DIR=%~dp0
cd /d "%PROJECT_DIR%"

echo Debug: Step 1
set RECREATE_VENV=0
if exist ".venv" (
    if not exist ".venv\Scripts\python.exe" (
        echo [i] Broken venv detected.
        set RECREATE_VENV=1
    )
) else (
    set RECREATE_VENV=1
)

echo Debug: Step 2
if "%RECREATE_VENV%"=="1" (
    if exist ".venv" rd /s /q ".venv"
    echo Creating virtual environment...
    python -m venv .venv
    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to create virtual environment. Please ensure Python is installed and added to PATH.
        pause
        exit /b 1
    )
    REM Immediately install critical deps if venv was just created
    echo Installing backend dependencies...
    cd backend
    if exist "pyproject.toml" (
        ..\\.venv\\Scripts\\python.exe -m pip install .
    ) else (
        ..\\.venv\\Scripts\\python.exe -m pip install flask flask-cors flask-sqlalchemy python-dotenv sqlalchemy-utils werkzeug edge-tts websockets pydub black mypy
    )
    cd ..
)

echo Debug: Step 3
set REINSTALL_NODE=0
if not exist "node_modules" (
    set REINSTALL_NODE=1
) else (
    if not exist "node_modules\.bin\vite.cmd" (
        echo [i] Frontend dependencies missing or broken.
        set REINSTALL_NODE=1
    )
)

if "%REINSTALL_NODE%"=="1" (
    echo Installing/Repairing frontend dependencies...
    if exist "node_modules" rd /s /q "node_modules"
    if exist "package-lock.json" del package-lock.json
    call npm install
)

echo Debug: Step 4
echo.
echo ===========================================
echo  [1/2] Starting Backend (Flask)...
echo ===========================================
echo Backend URL: http://localhost:5000
echo.

REM Robust backend launch
set BACKEND_CMD=..\\.venv\\Scripts\\python.exe app.py
if not exist ".venv\Scripts\python.exe" set BACKEND_CMD=python app.py

start "Backend (Flask)" cmd /k "cd backend && %BACKEND_CMD%"

REM Wait for backend to start
timeout /t 3 /nobreak

REM [4] START FRONTEND SERVICE
echo.
echo ===========================================
echo  [2/2] Starting Frontend (Vite)...
echo ===========================================
echo Frontend URL: http://localhost:8080
echo.

REM Robust frontend launch
start "Frontend (Vite)" cmd /k "npm run dev"

echo.
echo ===========================================
echo  Startup Complete!
echo ===========================================
echo.
echo Frontend: http://localhost:8080
echo Backend:  http://localhost:5000
echo.
echo Press Enter to close this window (services will keep running)
echo.
pause

