#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
PID_DIR="$ROOT/.pids"
mkdir -p "$PID_DIR"

if [ ! -f .env ]; then
  echo "Missing .env — run: npm run setup"
  exit 1
fi

export $(grep -v '^#' .env | xargs) 2>/dev/null || true

echo "==> Starting MongoDB (Docker)"
docker compose up -d
echo "    Waiting for MongoDB..."
sleep 3

start_bg() {
  local name="$1"
  local cmd="$2"
  local log="$PID_DIR/$name.log"
  echo "==> Starting $name"
  nohup bash -c "$cmd" > "$log" 2>&1 &
  echo $! > "$PID_DIR/$name.pid"
  echo "    PID $(cat "$PID_DIR/$name.pid") — log: $log"
}

start_bg "pipeline" "cd '$ROOT/services/cummins-ai-pipeline' && .venv/bin/python -m uvicorn api_server:app --host 0.0.0.0 --port 8000"
sleep 2
start_bg "simulator" "cd '$ROOT' && services/cummins-ai-pipeline/.venv/bin/python scripts/telemetry-simulator.py"
start_bg "backend" "cd '$ROOT/apps/Cummins-Software-hackathon-app/backend' && node server.js"
start_bg "frontend" "cd '$ROOT/apps/Cummins-Software-hackathon-app/frontend' && npm start"
start_bg "dashboard" "cd '$ROOT/apps/cummins-dashboard' && npm run dev"

echo ""
echo "=============================================="
echo "  ZeroScale is starting"
echo "=============================================="
echo "  Dashboard:     http://localhost:3000"
echo "  Demo app UI:   http://localhost:3001"
echo "  Express API:   http://localhost:5000"
echo "  Triage API:    http://localhost:8000"
echo "  API docs:      http://localhost:8000/docs"
echo ""
echo "  Stop all:  npm run stop"
echo "  Logs:      tail -f .pids/*.log"
echo "=============================================="
