#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_DIR="$ROOT/.pids"

stop_one() {
  local name="$1"
  local f="$PID_DIR/$name.pid"
  if [ -f "$f" ]; then
    local pid
    pid=$(cat "$f")
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      echo "Stopped $name (PID $pid)"
    fi
    rm -f "$f"
  fi
}

for name in dashboard frontend backend simulator pipeline; do
  stop_one "$name"
done

# React sometimes spawns child — free ports if needed (optional)
echo "Done. MongoDB still running via Docker (docker compose down to stop)."
