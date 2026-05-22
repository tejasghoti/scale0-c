#!/usr/bin/env python3
"""
Writes periodic cluster_logs documents so the dashboard has live metrics
and the poller can detect anomalies when CHAOS_SIMULATE is set.
"""
import os
import sys
import time
import math
from datetime import datetime, timezone

from pathlib import Path
from dotenv import load_dotenv

_root = Path(__file__).resolve().parents[1]
load_dotenv(_root / ".env")
load_dotenv(_root / "services" / "cummins-ai-pipeline" / ".env")

from pymongo import MongoClient

URI = os.getenv("LOG_DB_URI", "mongodb://localhost:27017")
DB = os.getenv("LOG_DB_NAME", "ai_logging")
COLL = os.getenv("LOG_COLLECTION", "cluster_logs")
INTERVAL = int(os.getenv("SIMULATOR_INTERVAL_SECONDS", "15"))
CHAOS_EVERY = int(os.getenv("SIMULATOR_CHAOS_EVERY_N", "0"))  # 0 = off


def pod_state(cpu_pct: float, mem_pct: float, status: str = "Running"):
    cpu_m = max(10, int((cpu_pct / 100) * 500))
    mem_mi = max(32, int((mem_pct / 100) * 512))
    return [
        {
            "Pod_Name": "cummins-backend-7d4f8b9c6-sim",
            "Deployment_Name": "cummins-backend",
            "Status": status,
            "CPU_Usage": f"{cpu_m}m",
            "CPU_Limit": "500m",
            "Memory_Usage": f"{mem_mi}Mi",
            "Memory_Limit": "512Mi",
        },
        {
            "Pod_Name": "cummins-frontend-6c2a1b0d9-sim",
            "Deployment_Name": "cummins-frontend",
            "Status": "Running",
            "CPU_Usage": "25m",
            "CPU_Limit": "100m",
            "Memory_Usage": "48Mi",
            "Memory_Limit": "256Mi",
        },
    ]


def main():
    print(f"[simulator] Connecting to {URI} → {DB}.{COLL}", flush=True)
    client = MongoClient(URI, serverSelectionTimeoutMS=5000)
    col = client[DB][COLL]
    tick = 0
    while True:
        tick += 1
        t = datetime.now(timezone.utc)
        cpu = 35 + math.sin(tick / 4) * 20
        mem = 50 + math.cos(tick / 5) * 15
        status = "Running"
        backend_logs = [f"[INFO] Simulator tick {tick} — cluster healthy"]

        if CHAOS_EVERY > 0 and tick % CHAOS_EVERY == 0:
            backend_logs = ["OOMKilled", "Container terminated due to memory limit exceeded"]
            status = "OOMKilled"
            mem = 98
            print(f"[simulator] Injected OOM chaos at tick {tick}", flush=True)

        doc = {
            "timestamp": t.isoformat(),
            "podState": pod_state(cpu, mem, status),
            "backendLogs": backend_logs,
            "frontendLogs": [f"[INFO] Frontend OK tick {tick}"],
            "simulator": True,
        }
        col.insert_one(doc)
        print(f"[simulator] Wrote log tick={tick} cpu~{cpu:.0f}% mem~{mem:.0f}%", flush=True)
        time.sleep(INTERVAL)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[simulator] Stopped.", flush=True)
        sys.exit(0)
