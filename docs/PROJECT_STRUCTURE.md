# Cummins ZeroScale — Project Structure Reference

This document describes **every folder and file** in the repository: what it does, how it connects to other parts of the system, and when you would edit it.

---

## Table of Contents

1. [Root Level](#root-level)
2. [apps/](#apps)
3. [apps/Cummins-Software-hackathon-app/](#appscummins-software-hackathon-app)
4. [apps/cummins-dashboard/](#appscummins-dashboard)
5. [services/](#services)
6. [services/cummins-ai-pipeline/](#servicescummins-ai-pipeline)
7. [infra/](#infra)
8. [docs/](#docs)

---

## Root Level

| Path | Type | Purpose |
|------|------|---------|
| `README.md` | Doc | Quick start, architecture, npm scripts, demo steps |
| `.env.example` | Config | Template for root `.env` (copy via `npm run setup`) |
| `.gitignore` | Config | Ignores `node_modules`, `.env`, `.next`, `.venv`, `.pids/` |
| `docker-compose.yml` | Infra | Local MongoDB 7 on port 27017 |
| `package.json` | Config | Monorepo scripts: `setup`, `start`, `stop`, `seed`, `mongo:up` |
| `docs/` | Folder | Extended documentation |

### scripts/

| Path | Purpose |
|------|---------|
| `setup.sh` | One-time install: deps, `.env`, Python venv |
| `start-all.sh` | Starts Docker Mongo + pipeline + simulator + backend + frontend + dashboard |
| `stop-all.sh` | Stops background processes (keeps Mongo running) |
| `seed-mongo.js` | Seeds `cluster_logs` (48 points) + demo issue `INC-DEMO001` |
| `telemetry-simulator.py` | Writes `cluster_logs` every 15s for live charts |

---

## apps/

Contains all **user-facing applications** — the demo workload and the AIOps dashboard. Neither folder runs the LangGraph pipeline; they consume or generate data that the pipeline uses.

---

## apps/Cummins-Software-hackathon-app/

**Purpose:** Demo e-commerce/inventory application deployed on Kubernetes. Serves as the **application under test** — when it misbehaves, telemetry triggers the self-healing pipeline. The AI pipeline can modify files in `backend/` when `target_repo` is `"app"`.

### Root files

| File | Purpose |
|------|---------|
| `README.md` | Placeholder / minimal notes for this sub-project |
| `.gitignore` | Ignores env files and dependencies for this app subtree |

---

### apps/Cummins-Software-hackathon-app/backend/

**Purpose:** Express.js REST API — products CRUD, log ingestion, health check. Runs on port **5000** in development and in the K8s `cummins-backend` deployment.

| File | Purpose |
|------|---------|
| `server.js` | Application entry point: loads env, connects MongoDB, mounts routes, starts HTTP server |
| `package.json` | Node dependencies: `express`, `mongoose`, `cors`, `dotenv` |
| `package-lock.json` | Locked dependency versions |
| `Dockerfile` | Container image build for Kubernetes deployment |
| `.dockerignore` | Files excluded from Docker build context |
| `seed.js` | Optional database seed script for sample products |

#### backend/config/

| File | Purpose |
|------|---------|
| `db.js` | Mongoose connection helper — reads `MONGO_URI` from environment |

#### backend/models/

| File | Purpose |
|------|---------|
| `Product.js` | Mongoose schema for inventory products (name, price, description, etc.) |
| `Log.js` | Mongoose schema for application logs (`alert_type`, `severity`, `service`, `message`, `metadata`) |

#### backend/controllers/

| File | Purpose |
|------|---------|
| `productController.js` | Business logic for create/read/update/delete products |

#### backend/routes/

| File | Purpose |
|------|---------|
| `productRoutes.js` | Express routes: `GET/POST/PUT/DELETE /api/products` |
| `logRoutes.js` | Express routes: `POST /api/logs` (store), `GET /api/logs` (list). Basic incident detection logs `api_failure` to console |
| `chaosRoutes.js` | `GET /api/chaos` — list scenarios; `POST /api/chaos/:scenario` — inject chaos into `cluster_logs` |

#### backend/utils/

| File | Purpose |
|------|---------|
| `clusterLogs.js` | Builds `podState` documents and inserts into `ai_logging.cluster_logs` |

#### backend/middleware/

| File | Purpose |
|------|---------|
| `logger.js` | Request/response logging middleware (method, URL, status, timing) |

**API surface used by frontend:**

- `GET /health` — health probe (referenced in K8s, currently commented out in deployment)
- `/api/products` — inventory CRUD
- `/api/logs` — telemetry from frontend `logger.js`

---

### apps/Cummins-Software-hackathon-app/frontend/

**Purpose:** React single-page app — product inventory UI branded as **"The Archive"**. Built with Create React App. Served on port **3000** (dev) or **80** (K8s `cummins-frontend`).

| File | Purpose |
|------|---------|
| `package.json` | React app dependencies and scripts (`start`, `build`, `test`) |
| `package-lock.json` | Locked npm versions |
| `Dockerfile` | Production static build served via nginx or similar |
| `.dockerignore` | Docker build exclusions |
| `.gitignore` | CRA defaults (build/, node_modules/) |
| `README.md` | Create React App default readme |

#### frontend/public/

| File | Purpose |
|------|---------|
| `index.html` | HTML shell — root div for React mount |
| `manifest.json` | PWA manifest metadata |
| `robots.txt` | Search engine crawler rules |

#### frontend/src/

| File | Purpose |
|------|---------|
| `index.js` | React DOM entry — renders `<App />` |
| `index.css` | Global styles |
| `App.js` | Root layout: header, `ProductList`, footer |
| `App.css` | App-level styling |
| `App.test.js` | Default CRA test stub |
| `setupTests.js` | Jest/testing-library setup |
| `reportWebVitals.js` | CRA performance metrics hook |
| `logo.svg` | React logo asset |

#### frontend/src/components/

| File | Purpose |
|------|---------|
| `ProductList.js` | Fetches and displays all products |
| `ProductCard.js` | Single product card UI |
| `ProductForm.js` | Form to add/edit products |
| `OpsPanel.js` | Chaos injector buttons → `POST /api/chaos/:scenario` |

#### frontend/src/services/

| File | Purpose |
|------|---------|
| `api.js` | Axios (or fetch) client — base URL for backend API |
| `logger.js` | `logEvent()` — POSTs structured logs to `/api/logs` with `alert_type`, `severity`, `service`, `message` |

**Connection to AIOps:** Frontend logs go to the app MongoDB, not directly to `ai_logging.cluster_logs`. Cluster telemetry is typically written by a separate agent. The pipeline looks for `CHAOS:` strings in `cluster_logs` — inject via edge tests or external writers.

---

## apps/cummins-dashboard/

**Purpose:** **AIOps Command Center** — Next.js 16 dashboard for incident monitoring, telemetry charts, logs, and automation demos. Reads MongoDB (`ai_logging`, `aiops_tracker`). Does not execute LangGraph.

### Root / config files

| File | Purpose |
|------|---------|
| `package.json` | Dependencies: `next`, `react`, `mongodb`, `tailwindcss` |
| `package-lock.json` | Locked versions |
| `tsconfig.json` | TypeScript compiler options |
| `next.config.ts` | Next.js configuration |
| `postcss.config.mjs` | PostCSS for Tailwind |
| `eslint.config.mjs` | ESLint rules |
| `.gitignore` | Ignores `.next/`, `node_modules/`, `.env*` |
| `README.md` | Default Next.js create-app readme |
| `design.txt` | Large HTML/Tailwind design reference (UI mockup source) — not loaded at runtime |
| `hackathon_presentation.md` | Written hackathon submission for the dashboard component |
| `CLAUDE.md` | AI assistant context for this app (Cursor/Codex) |
| `AGENTS.md` | Agent instructions for development in this folder |

#### public/

| File | Purpose |
|------|---------|
| `next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg` | Static SVG assets |

#### lib/

| File | Purpose |
|------|---------|
| `mongodb.ts` | Singleton MongoDB client — requires `LOG_DB_URI`; shared across API routes and server components |

---

### apps/cummins-dashboard/app/

Next.js **App Router** directory — pages and API routes.

| File | Purpose |
|------|---------|
| `layout.tsx` | Root layout — fonts, `Sidebar`, `TopNavBar`, global shell |
| `globals.css` | Global Tailwind / design tokens |
| `page.tsx` | Home dashboard — server-fetches issues from `aiops_tracker`, passes to `DashboardClient` |

#### app/telemetry/

| File | Purpose |
|------|---------|
| `page.tsx` | Telemetry page — CPU/memory/pod health visualizations |

#### app/logs/

| File | Purpose |
|------|---------|
| `page.tsx` | Log viewer page |

#### app/inventory/

| File | Purpose |
|------|---------|
| `page.tsx` | Inventory-related view (products / workload context) |

#### app/automation/

| File | Purpose |
|------|---------|
| `page.tsx` | **Automation simulator** — staged UI demo (detection → validation → execution → audit → resolution). Calls `/api/issues` and `/api/resolve`. Mostly scripted logs with optional real DB updates |

#### app/api/

Server-side API routes (Node.js runtime).

| File | Purpose |
|------|---------|
| `issues/route.ts` | `GET` — list up to 100 issues from `aiops_tracker.issues` |
| `metrics/route.ts` | `GET` — last 48 `cluster_logs` from `ai_logging` for charts |
| `logs/route.ts` | `GET` — log data for logs page |
| `generate-rca/route.ts` | `POST` — returns template-based Root Cause Analysis text (simulated AI delay). **Not a live LLM call** |
| `resolve/route.ts` | `POST` — sets issue `status: resolved` in MongoDB by `incidentId` |
| `reset/route.ts` | `POST` — reset/demo utility for tracker data (if used) |
| `trigger-triage/route.ts` | `POST` — proxy to triage API edge tests |
| `incident/[id]/route.ts` | `GET` — proxy incident status from triage API |

---

### apps/cummins-dashboard/components/

| File | Purpose |
|------|---------|
| `DashboardClient.tsx` | **Main UI** (~1000+ lines): incident list, live SVG charts, workflow timelines, status badges, polling/refetch. Client component receiving `initialIssues` from server |
| `Sidebar.tsx` | Left navigation — links to dashboard, telemetry, logs, inventory, automation |
| `TopNavBar.tsx` | Top header bar — branding, actions |

---

## services/

Contains **backend services** that are not end-user web apps — here, the AI pipeline only.

---

## services/cummins-ai-pipeline/

**Purpose:** Core **self-healing AIOps engine** — FastAPI triage gateway, MongoDB poller, LangGraph workflow, issue tracker, optional Aider worker.

| File | Purpose |
|------|---------|
| `api_server.py` | **Main entry point** — FastAPI app on port 8000: `/trigger-triage`, incident store, queue worker, edge tests, starts poller thread on startup |
| `workflow.py` | LangGraph `StateGraph` definition — nodes, conditional edges, `run_incident()` helper |
| `nodes.py` | All graph node implementations: threat, feasibility, LLM prompt drafting, Aider HTTP call, evaluation, PR finalize, Jira/email handoff |
| `graph_state.py` | `IncidentState` TypedDict — schema for data passed between graph nodes |
| `tracker.py` | `IssueTracker` class — MongoDB CRUD for `aiops_tracker.issues` + append-only `timeline[]` |
| `poller_job.py` | Background poller — reads `ai_logging.cluster_logs`, detects anomalies, POSTs to triage API |
| `aider_worker_service.py` | Standalone FastAPI service (port 9000) — runs Aider CLI, validates, commits, opens GitHub PR |
| `export_issues.py` | Utility to export issues from MongoDB to JSON |
| `issues_export.json` | Sample/exported issue data (demo or backup) |
| `requirements.txt` | Python deps: `langgraph`, `fastapi`, `openai`, `pymongo`, `httpx`, etc. |
| `hackathon_submission_details.md` | Hackathon write-up for the pipeline |
| `.gitignore` | Ignores `.env`, `.venv/`, `__pycache__/` |

### Key modules — deep dive

#### `api_server.py`

- `_incident_store` — in-memory map of incident states
- `_incident_queue` — single-worker FIFO queue
- `_active_signature_to_incident` — dedupe map (`app:oom_killed`, etc.)
- `_GUARDRAILS` — per-repo edit rules injected into workflow
- `_ANOMALY_SIGNATURE_RULES` — substring → anomaly type for dedupe
- Edge test routes for demos without real failures

#### `workflow.py`

- `dos_router` — `is_dos_attack` → halt path
- `feasibility_router` — `sde_handoff` vs continue
- `evaluation_router` — `resolved` vs `handoff`
- `build_graph()` / `get_compiled_graph()` / `run_incident()`

#### `nodes.py`

| Function | Role |
|----------|------|
| `assess_threat_level` | Logs DoS flag, appends tracker step |
| `trigger_dos_placeholder` | Sets `dos_blocked`, ends graph |
| `assess_feasibility` | `_is_ai_feasible()` — unknown anomalies → handoff |
| `draft_aider_prompt` | Claude via FastRouter + `_CHAOS_SIGNALS` heuristics |
| `execute_aider_worker` | POST to `WORKER_BASE_URL` + `WORKER_PATH` |
| `evaluate_work` | Parses worker output for success |
| `finalize_pr` | Status `resolved`, saves PR URL |
| `handoff_to_sde` | Jira + SMTP notifications |

Env vars at top of `nodes.py`: `WORKER_MODE` (`mock`|`live`), `ENABLE_LLM`, `WORKER_BASE_URL`, `FASTROUTER_*`, `JIRA_*`, `SMTP_*`, `MAX_ATTEMPTS`

#### `poller_job.py`

- `_ANOMALY_RULES` — chaos/OOM/crash strings → `(type, target_repo)`
- Adaptive bands: CPU %, RPS, memory % for scale up/down
- `_filter_frontend_backend_pods` — only `cummins-backend` / `cummins-frontend`
- `_dispatch_to_triage` — HTTP client to triage API
- `main()` — infinite poll loop

#### `tracker.py`

- `create_issue()` — insert new issue doc
- `append_step()` — push to `timeline[]` after each graph node
- `update_status()` — set `status`, `pr_url`, `resolved_at`
- `get_issue()` / `list_issues()` — read APIs for dashboard and `api_server`

#### `graph_state.py`

Fields: `incident_id`, `target_repo`, `raw_log`, `is_dos_attack`, `attacker_ips`, `manager_instructions`, `aider_prompt`, `aider_output`, `test_results`, `attempt_count`, `status`, `error_message`

#### `aider_worker_service.py`

- Clones/edits local repo paths (`APP_REPO_PATH`, `K8S_REPO_PATH`)
- Runs `aider --yes-always` with prompt from pipeline
- Creates GitHub PR via `GH_TOKEN`, `GH_OWNER`, repo names

---

## infra/

Kubernetes and deployment manifests — **target for `target_repo: "k8s"`** remediation.

---

## infra/Cummins-Software-hackathon-k8s/

| File | Purpose |
|------|---------|
| `deployment.yaml` | Two Deployments: `cummins-backend` (port 5000, 512Mi memory) and `cummins-frontend` (port 80). Backend probes commented out. Images: `rohitg2304/cummins-*` |
| `service.yaml` | `cummins-backend` ClusterIP :5000; `cummins-frontend` NodePort :80 (nodePort 30007) |
| `secret.yaml` | Kubernetes Secret template for `MONGO_URI` — **never commit real credentials** |
| `README.md` | Minimal placeholder |

**AI pipeline edits:** When fixing OOM or scaling, Aider modifies `deployment.yaml` memory `requests`/`limits` within allowed tiers [128, 256, 512, 1024] Mi.

---

## docs/

| File | Purpose |
|------|---------|
| `PROJECT_STRUCTURE.md` | This file — per-folder and per-file reference |
| `LOCAL_SETUP.md` | Detailed local run guide and troubleshooting |
| `COMPLETION_STATUS.md` | Tier 1/2/3 feature checklist |
| `GITHUB_SETUP.md` | Step-by-step guide to push the repo to GitHub |

---

## Data Flow Cheat Sheet

```
cluster_logs (ai_logging)
    → poller_job.py
    → api_server.py (/trigger-triage)
    → workflow.py + nodes.py
    → tracker.py → issues (aiops_tracker)
    → cummins-dashboard (page.tsx, DashboardClient.tsx)

Express /api/logs
    → app MongoDB (separate from ai_logging unless bridged externally)

Aider worker
    → modifies apps/.../backend OR infra/.../deployment.yaml
    → GitHub PR
```

---

## Files Safe to Edit vs. Handle With Care

| Safe for hackathon tweaks | Edit carefully |
|---------------------------|----------------|
| Dashboard UI components | `nodes.py` (production handoff logic) |
| `hackathon_*.md` docs | `secret.yaml` (secrets) |
| Edge tests in `api_server.py` | `deployment.yaml` (live cluster) |
| Demo app products/UI | `WORKER_BASE_URL` / API keys in `.env` |

---

## Related Reading

- [README.md](../README.md) — setup, architecture, APIs
- [GITHUB_SETUP.md](./GITHUB_SETUP.md) — publish to GitHub
