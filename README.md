# Cummins ScaleZero — AIOps Self-Healing Platform

**Clone → setup → start → full stack runs on your PC** (MongoDB in Docker, mock AI worker, no API keys required).

| Service | URL |
|---------|-----|
| **AIOps Dashboard** | http://localhost:3000 |
| **Demo app (React)** | http://localhost:3001 |
| **Express API** | http://localhost:5000 |
| **Triage API + Swagger** | http://localhost:8000 · http://localhost:8000/docs |

---

## Quick start (first time)

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for MongoDB)
- Node.js 18+
- Python 3.10+
- Git

### 1. Clone and setup

```bash
git clone https://github.com/YOUR_USERNAME/Cummins-ZeroScale.git
cd Cummins-ZeroScale
npm run setup
```

This creates `.env`, installs Node/Python dependencies, and configures all services.

### 2. Start MongoDB and seed data

```bash
npm run mongo:up
npm run seed
```

### 3. Start everything

```bash
npm run start
```

Wait ~30 seconds for all services. Open **http://localhost:3000** (dashboard).

### 4. Stop

```bash
npm run stop
npm run mongo:down   # optional — stops MongoDB container
```

---

## Demo the self-healing loop

### Option A — Chaos buttons (demo app)

1. Open http://localhost:3001  
2. Use **AIOps Chaos Injector** → click **OOM Killed** or **Health Check Fail**  
3. Within ~10s the poller sends the incident to the pipeline  
4. Refresh http://localhost:3000 — new incident + timeline  

### Option B — Dashboard automation

1. Open http://localhost:3000/automation  
2. Click **Inject Test Anomaly** — calls the real triage API  

### Option C — curl

```bash
curl -X POST http://localhost:8000/edge-test/code-edit-k8s
curl http://localhost:8000/issues
```

---

## What runs locally (Tier 1)

| Component | Default mode |
|-----------|----------------|
| MongoDB | Docker `localhost:27017` |
| AI Manager | **Heuristic** (`ENABLE_LLM=false`) — no API key |
| Aider worker | **Mock** (`WORKER_MODE=mock`) — simulates PR success |
| Poller | Embedded in triage API — reads `cluster_logs` |
| Telemetry | `scripts/telemetry-simulator.py` — writes metrics every 15s |

### Optional Tier 2 (real AI fixes)

Edit `.env`:

```bash
ENABLE_LLM=true
FASTROUTER_API_KEY=your_key
WORKER_MODE=live
WORKER_BASE_URL=http://localhost:9000
```

Run Aider worker: `cd services/cummins-ai-pipeline && .venv/bin/uvicorn aider_worker_service:app --port 9000`

---

## Architecture

```
Demo App (:3001/:5000) ──chaos──▶ MongoDB (cluster_logs)
Telemetry Simulator ─────────────▶ MongoDB (cluster_logs)
Poller ──────────────────────────▶ Triage API (:8000) ──▶ LangGraph
                                                      └──▶ Mock/Live Worker
Tracker ─────────────────────────▶ MongoDB (aiops_tracker)
Dashboard (:3000) ◀──────────────── MongoDB
```

Full details: [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) · [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md)

---

## Repository layout

```
apps/
  Cummins-Software-hackathon-app/   # React + Express demo workload
  cummins-dashboard/               # Next.js AIOps command center
services/
  cummins-ai-pipeline/             # FastAPI + LangGraph + poller
infra/
  Cummins-Software-hackathon-k8s/  # Kubernetes manifests
scripts/                           # setup, start, stop, seed, simulator
docs/                              # Extended documentation
```

---

## Environment variables

Copy `.env.example` → `.env` (done by `npm run setup`).

| Variable | Default | Purpose |
|----------|---------|---------|
| `LOG_DB_URI` | `mongodb://localhost:27017` | MongoDB for logs + tracker |
| `WORKER_MODE` | `mock` | `mock` or `live` Aider worker |
| `ENABLE_LLM` | `false` | `true` = Claude via FastRouter |
| `TRIAGE_API_URL` | `http://localhost:8000` | Poller → triage |
| `MONGO_URI` | `mongodb://localhost:27017/cummins_app` | Demo app database |

---

## npm scripts

| Command | Action |
|---------|--------|
| `npm run setup` | Install all deps, create `.env` files |
| `npm run mongo:up` | Start MongoDB (Docker) |
| `npm run seed` | Seed metrics + demo incident |
| `npm run start` | Start all services |
| `npm run stop` | Stop app processes |
| `npm run pipeline` | Triage API only |
| `npm run dashboard` | Dashboard only |

---

## LangGraph pipeline

```
Assess_Threat → [DoS?] → Assess_Feasibility → Draft_Prompt → Execute_Worker → Evaluate → Finalize / Handoff
```

Statuses: `pending` · `in_progress` · `resolved` · `dos_blocked` · `sde_handoff` · `escalated`

---

## Documentation

| Doc | Contents |
|-----|----------|
| [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) | Detailed setup & troubleshooting |
| [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) | Every folder and file explained |
| [docs/COMPLETION_STATUS.md](docs/COMPLETION_STATUS.md) | What's done vs optional |
| [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md) | Push to GitHub |

---

## Publishing to GitHub

```bash
git init
git add .
git status   # confirm no .env or node_modules
git commit -m "Cummins ZeroScale: runnable local AIOps platform"
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git push -u origin main
```

See [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md) for the full checklist.

---

## Hackathon context

Built for the **Williams Sonoma / Cummins hackathon** — AIOps with observability, LangGraph orchestration, and autonomous remediation (mock or live).

**License:** Add your license before public release.
