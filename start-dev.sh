#!/usr/bin/env bash
set -euo pipefail

# Lingua Leap Development Startup Script (macOS / Linux)
# Creates venv if missing, installs deps, and starts backend + frontend in background.

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo
echo "==========================================="
echo " Lingua Leap Development Environment"
echo "==========================================="
echo

find_port_pids() {
  local port="$1"

  if command -v lsof >/dev/null 2>&1; then
    lsof -ti tcp:"$port" 2>/dev/null || true
    return
  fi

  if command -v ss >/dev/null 2>&1; then
    ss -ltnp "( sport = :$port )" 2>/dev/null | sed -n 's/.*pid=\([0-9]\+\).*/\1/p' | sort -u || true
    return
  fi

  if command -v fuser >/dev/null 2>&1; then
    fuser "$port"/tcp 2>/dev/null | tr ' ' '\n' || true
  fi
}

stop_port_processes() {
  local port="$1"
  local label="$2"
  local pids

  pids="$(find_port_pids "$port" | tr '\n' ' ' | xargs 2>/dev/null || true)"
  if [ -z "$pids" ]; then
    return
  fi

  echo "Stopping existing $label process(es) on port $port: $pids"
  kill $pids 2>/dev/null || true
  sleep 2

  local remaining
  remaining="$(find_port_pids "$port" | tr '\n' ' ' | xargs 2>/dev/null || true)"
  if [ -n "$remaining" ]; then
    echo "Force stopping stubborn process(es) on port $port: $remaining"
    kill -9 $remaining 2>/dev/null || true
    sleep 1
  fi
}

cleanup_stale_pid_file() {
  local pid_file="$1"

  if [ ! -f "$pid_file" ]; then
    return
  fi

  local pid
  pid="$(cat "$pid_file" 2>/dev/null || true)"
  if [ -n "$pid" ] && ! kill -0 "$pid" 2>/dev/null; then
    rm -f "$pid_file"
  fi
}

# Ensure virtualenv and Linux layout
if [ ! -d ".venv" ] || [ ! -x ".venv/bin/python" ]; then
  echo "Creating/updating virtual environment..."
  rm -rf .venv
  python3 -m venv .venv
fi

# Install frontend deps if needed
if [ ! -d "node_modules" ]; then
  echo "Installing frontend dependencies..."
  npm install
fi

echo
echo "Installing backend dependencies into .venv..."
# Use venv's python to install packages (avoid sourcing activate which may be missing)
"${DIR}"/.venv/bin/python -m pip install -q --upgrade pip setuptools wheel || true
"${DIR}"/.venv/bin/python -m pip install -q flask flask-cors flask-sqlalchemy python-dotenv sqlalchemy-utils werkzeug edge-tts websockets pydub black mypy

cleanup_stale_pid_file backend.pid
cleanup_stale_pid_file frontend.pid
stop_port_processes 5000 "backend"
stop_port_processes 8080 "frontend"

echo
echo "==========================================="
echo " [1/2] Starting Backend (Flask)..."
echo "==========================================="
echo "Backend URL: http://localhost:5000"
echo

BACKEND_LOG=backend.log
BACKEND_PID=backend.pid
nohup ./.venv/bin/python backend/app.py > "$BACKEND_LOG" 2>&1 &
echo $! > "$BACKEND_PID"
echo "Backend started (PID $(cat $BACKEND_PID)), log: $BACKEND_LOG"

sleep 3

echo
echo "==========================================="
echo " [2/2] Starting Frontend (Vite)..."
echo "==========================================="
echo "Frontend URL: http://localhost:8080"
echo

FRONTEND_LOG=frontend.log
FRONTEND_PID=frontend.pid
# Start vite using the local node binary to avoid picking up a system 'vite'
# Expose on 0.0.0.0 and force port 8080 so external proxies can forward to it
if command -v node >/dev/null 2>&1 && [ -f node_modules/vite/bin/vite.js ]; then
  QT_QPA_PLATFORM=offscreen nohup node node_modules/vite/bin/vite.js --host 0.0.0.0 --port 8080 --strictPort > "$FRONTEND_LOG" 2>&1 &
else
  QT_QPA_PLATFORM=offscreen nohup npm run dev -- --host 0.0.0.0 --port 8080 --strictPort > "$FRONTEND_LOG" 2>&1 &
fi
echo $! > "$FRONTEND_PID"
echo "Frontend started (PID $(cat $FRONTEND_PID)), log: $FRONTEND_LOG"

echo
echo "==========================================="
echo " Startup Complete!"
echo "==========================================="
echo "Frontend: http://localhost:8080"
echo "Backend:  http://localhost:5000"
echo
echo "To stop services:"
echo "  kill \$(cat $FRONTEND_PID) || true"
echo "  kill \$(cat $BACKEND_PID) || true"
echo
