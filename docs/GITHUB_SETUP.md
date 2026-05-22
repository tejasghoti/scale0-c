# Publishing Cummins ZeroScale to GitHub

The project is now **runnable locally** (Tier 1: Docker Mongo + mock worker). Follow these steps to publish it. Run commands from the **repository root** unless noted otherwise.

**Repository root:**

```text
/Users/tejas/projects:Hackathons/Williams_Sonama Hackathon/Final Repo/Cummins-ZeroScale-main
```

---

## Before You Push — Security Checklist

- [ ] No `.env` files with real API keys are committed (they are in `.gitignore`)
- [ ] `infra/Cummins-Software-hackathon-k8s/secret.yaml` has no real passwords (use placeholders)
- [ ] No MongoDB connection strings in committed code
- [x] Hardcoded ngrok URL removed from `nodes.py` (uses `WORKER_BASE_URL` env)
- [ ] Verify `.env` is not staged (`git status`)

---

## Option A — New GitHub Repository (Recommended)

### Step 1 — Create the repo on GitHub

1. Go to https://github.com/new
2. Repository name: e.g. `Cummins-ZeroScale` or `cummins-zeroscale-aiops`
3. Description: *AIOps self-healing platform with LangGraph, Next.js command center, and K8s demo workload*
4. Choose **Public** or **Private**
5. Do **not** initialize with README (you already have one)
6. Click **Create repository**
7. Copy the remote URL, e.g. `https://github.com/YOUR_USERNAME/Cummins-ZeroScale.git`

### Step 2 — Initialize git locally

Open Terminal and run:

```bash
cd "/Users/tejas/projects:Hackathons/Williams_Sonama Hackathon/Final Repo/Cummins-ZeroScale-main"

git init
git branch -M main
```

### Step 3 — Stage and commit

```bash
git add .
git status
```

Confirm that `.env`, `node_modules`, `.next`, and `.venv` are **not** listed. If they appear, stop and check `.gitignore`.

```bash
git commit -m "Initial commit: Cummins ZeroScale AIOps platform

- LangGraph self-healing pipeline (FastAPI + poller + tracker)
- Next.js AIOps command center dashboard
- React/Express demo workload + Kubernetes manifests
- Project documentation (README, structure guide, GitHub setup)"
```

### Step 4 — Connect remote and push

Replace `YOUR_USERNAME` and `REPO_NAME` with your values:

```bash
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git push -u origin main
```

If GitHub asks for authentication:

- **HTTPS:** use a [Personal Access Token](https://github.com/settings/tokens) as the password (not your GitHub password)
- **SSH:** use `git@github.com:YOUR_USERNAME/REPO_NAME.git` as remote if you have SSH keys set up

```bash
git remote set-url origin git@github.com:YOUR_USERNAME/REPO_NAME.git
git push -u origin main
```

### Step 5 — Verify on GitHub

1. Refresh your repository page
2. Confirm `README.md` renders on the home page
3. Open `docs/PROJECT_STRUCTURE.md` and `docs/GITHUB_SETUP.md`

---

## Option B — Push to an Existing Repository

If you already created a repo with a README or license:

```bash
cd "/Users/tejas/projects:Hackathons/Williams_Sonama Hackathon/Final Repo/Cummins-ZeroScale-main"
git init
git branch -M main
git add .
git commit -m "Initial commit: Cummins ZeroScale AIOps platform"
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git pull origin main --allow-unrelated-histories
# Resolve any merge conflicts if prompted, then:
git push -u origin main
```

---

## Updating the Repo Later

After you change code or docs:

```bash
cd "/Users/tejas/projects:Hackathons/Williams_Sonama Hackathon/Final Repo/Cummins-ZeroScale-main"
git add .
git status
git commit -m "Describe your change in one clear sentence"
git push
```

---

## Recommended GitHub Repository Settings

| Setting | Recommendation |
|---------|----------------|
| **About** | Add topics: `aiops`, `langgraph`, `kubernetes`, `nextjs`, `fastapi`, `hackathon` |
| **README** | Already at root — shows automatically |
| **Secrets** | Store `LOG_DB_URI`, `FASTROUTER_API_KEY`, etc. in GitHub Actions secrets only if you add CI later |
| **Branch protection** | Optional for `main` if working in a team |

---

## Optional — Add a LICENSE

If the repo is public, add a license file at the root, e.g. `MIT LICENSE`, then:

```bash
git add LICENSE
git commit -m "Add MIT license"
git push
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `git: command not found` | Install Xcode Command Line Tools: `xcode-select --install` |
| `remote origin already exists` | `git remote remove origin` then add again |
| Push rejected (non-fast-forward) | Pull first: `git pull origin main --rebase` then `git push` |
| Large file rejected | Ensure `node_modules` and `.next` are gitignored; never commit them |
| Authentication failed | Use PAT for HTTPS or set up SSH keys |

---

## Quick Command Summary

```bash
cd "/Users/tejas/projects:Hackathons/Williams_Sonama Hackathon/Final Repo/Cummins-ZeroScale-main"
git init
git branch -M main
git add .
git commit -m "Initial commit: Cummins ZeroScale AIOps platform"
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git push -u origin main
```

Replace `YOUR_USERNAME` and `REPO_NAME`, then open your repo URL in the browser.
