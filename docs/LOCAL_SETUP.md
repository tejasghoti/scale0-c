# Local Setup Guide — Cummins ZeroScale

Step-by-step instructions to run the **entire platform on your PC** after cloning the repository.

---

## 1. Install prerequisites

| Tool | Check | Install |
|------|-------|---------|
| Docker Desktop | `docker --version` | https://www.docker.com/products/docker-desktop/ |
| Node.js 18+ | `node --version` | https://nodejs.org/ |
| Python 3.10+ | `python3 --version` | `brew install python` (macOS) |
| Git | `git --version` | Xcode CLI or git-scm.com |

---

## 2. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Cummins-ZeroScale.git
cd Cummins-ZeroScale
```

---

## 3. One-time setup

```bash
npm run setup
```

This will:

- Copy `.env.example` → `.env`
- Copy env files into `apps/cummins-dashboard`, `services/cummins-ai-pipeline`, and the Express backend
- Run `npm install` in dashboard, demo frontend, and demo backend
- Create Python virtualenv in `services/cummins-ai-pipeline/.venv` and install requirements

**Expected time:** 3–8 minutes depending on network.

---

## 4. Start MongoDB

```bash
npm run mongo:up
```

Verify:

```bash
docker ps
# Should show zeroscale-mongo on port 27017
```

---

## 5. Seed sample data (recommended)

```bash
npm run seed
```

Creates:

- 48 `cluster_logs` documents (charts on dashboard)
- Demo incident `INC-DEMO001` in `aiops_tracker`

---

## 6. Start all services

```bash
npm run start
```

Processes started (logs in `.pids/*.log`):

| Process | Port | Log file |
|---------|------|----------|
| Triage API (LangGraph) | 8000 | `.pids/pipeline.log` |
| Telemetry simulator | — | `.pids/simulator.log` |
| Express backend | 5000 | `.pids/backend.log` |
| React demo app | 3001 | `.pids/frontend.log` |
| Next.js dashboard | 3000 | `.pids/dashboard.log` |

**Wait 30–60 seconds** for React/Next to compile.

---

## 7. Verify each service

| Check | Command or URL |
|-------|----------------|
| MongoDB | `docker exec zeroscale-mongo mongosh --eval "db.adminCommand('ping')"` |
| Triage API | http://localhost:8000/health |
| Dashboard | http://localhost:3000 |
| Demo app | http://localhost:3001 |
| Backend health | http://localhost:5000/health |

---

## 8. Run a full demo

### Chaos injection (recommended)

1. Open http://localhost:3001  
2. Click **OOM Killed** in the Chaos Injector panel  
3. Watch `.pids/pipeline.log`: `tail -f .pids/pipeline.log`  
4. After ~10–30s, open http://localhost:3000 and refresh — new incident appears  

### Edge test (instant)

```bash
curl -X POST http://localhost:8000/edge-test/code-edit-k8s
curl http://localhost:8000/issues | python3 -m json.tool
```

### Automation page

1. http://localhost:3000/automation  
2. **Inject Test Anomaly** — triggers real LangGraph via proxy API  

---

## 9. Stop services

```bash
npm run stop
```

MongoDB keeps running until:

```bash
npm run mongo:down
```

---

## Running services individually

Useful for debugging:

```bash
# Terminal 1 — MongoDB
npm run mongo:up

# Terminal 2 — Pipeline
npm run pipeline

# Terminal 3 — Simulator
npm run simulator

# Terminal 4 — Backend
npm run backend

# Terminal 5 — Frontend
npm run frontend

# Terminal 6 — Dashboard
npm run dashboard
```

---

## Troubleshooting

### Port already in use

```bash
lsof -i :3000
lsof -i :3001
lsof -i :5000
lsof -i :8000
kill -9 <PID>
```

### MongoDB connection refused

```bash
docker compose up -d
docker logs zeroscale-mongo
```

### Dashboard shows no data

```bash
npm run seed
# Wait for simulator (started by npm run start) or inject chaos
```

### Pipeline does not resolve incidents

Check `.env`:

```bash
WORKER_MODE=mock
ENABLE_LLM=false
```

View pipeline log:

```bash
tail -f .pids/pipeline.log
```

### `npm run setup` fails on Python

```bash
cd services/cummins-ai-pipeline
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

### React app opens on wrong port

Frontend is configured for **3001** in `package.json` (`PORT=3001`). Dashboard uses **3000**.

---

## Optional: enable real LLM + Aider

1. Set in `.env`:
   ```bash
   ENABLE_LLM=true
   FASTROUTER_API_KEY=sk-...
   WORKER_MODE=live
   ```
2. Start Aider worker (requires Aider CLI, git repos, `GH_TOKEN`):
   ```bash
   cd services/cummins-ai-pipeline
   .venv/bin/uvicorn aider_worker_service:app --port 9000
   ```
3. Restart pipeline: `npm run stop && npm run start`

---

## Next steps

- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) — file reference  
- [COMPLETION_STATUS.md](./COMPLETION_STATUS.md) — feature checklist  
- [GITHUB_SETUP.md](./GITHUB_SETUP.md) — publish to GitHub  
