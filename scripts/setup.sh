#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Cummins ZeroScale setup"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "    Created .env from .env.example"
else
  echo "    .env already exists"
fi

# Propagate env to services
LOG_URI=$(grep LOG_DB_URI .env | cut -d= -f2- || echo "mongodb://localhost:27017")
cat > apps/cummins-dashboard/.env.local <<EOF
LOG_DB_URI=${LOG_URI}
TRIAGE_API_URL=http://localhost:8000
EOF

cp .env services/cummins-ai-pipeline/.env 2>/dev/null || cp .env.example services/cummins-ai-pipeline/.env
cp apps/Cummins-Software-hackathon-app/backend/.env.example apps/Cummins-Software-hackathon-app/backend/.env 2>/dev/null || true
grep -q LOG_DB_URI apps/Cummins-Software-hackathon-app/backend/.env 2>/dev/null || {
  cat >> apps/Cummins-Software-hackathon-app/backend/.env <<EOF
LOG_DB_URI=mongodb://localhost:27017
LOG_DB_NAME=ai_logging
LOG_COLLECTION=cluster_logs
EOF
}

echo "==> Installing dashboard dependencies"
(cd apps/cummins-dashboard && npm install)

echo "==> Installing demo app dependencies"
(cd apps/Cummins-Software-hackathon-app/backend && npm install)
(cd apps/Cummins-Software-hackathon-app/frontend && npm install)

echo "==> Installing root seed dependencies"
npm install mongodb dotenv --no-save 2>/dev/null || npm install mongodb dotenv

echo "==> Python pipeline venv"
(cd services/cummins-ai-pipeline && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt)

echo ""
echo "Setup complete. Next steps:"
echo "  1. docker compose up -d"
echo "  2. npm run seed"
echo "  3. npm run start   (or: ./scripts/start-all.sh)"
