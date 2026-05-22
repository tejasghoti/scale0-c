#!/usr/bin/env node
/**
 * Seeds MongoDB with sample cluster_logs and a demo issue for first-run dashboard.
 * Usage: node scripts/seed-mongo.js
 */
const { MongoClient } = require("mongodb");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const URI = process.env.LOG_DB_URI || "mongodb://localhost:27017";

function podState(cpuPct = 45, memPct = 55) {
  const cpuUsage = Math.round((cpuPct / 100) * 500);
  const memUsage = Math.round((memPct / 100) * 512);
  return [
    {
      Pod_Name: "cummins-backend-7d4f8b9c6-seed01",
      Deployment_Name: "cummins-backend",
      Status: "Running",
      CPU_Usage: `${cpuUsage}m`,
      CPU_Limit: "500m",
      Memory_Usage: `${memUsage}Mi`,
      Memory_Limit: "512Mi",
    },
    {
      Pod_Name: "cummins-frontend-6c2a1b0d9-seed01",
      Deployment_Name: "cummins-frontend",
      Status: "Running",
      CPU_Usage: "30m",
      CPU_Limit: "100m",
      Memory_Usage: "64Mi",
      Memory_Limit: "256Mi",
    },
  ];
}

async function main() {
  const client = new MongoClient(URI);
  await client.connect();
  console.log("Connected to MongoDB:", URI);

  const logging = client.db("ai_logging").collection("cluster_logs");
  const tracker = client.db("aiops_tracker").collection("issues");

  const now = new Date();
  const logs = [];
  for (let i = 47; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 60 * 1000);
    const cpu = 30 + Math.sin(i / 5) * 25 + (i > 40 ? 15 : 0);
    const mem = 40 + Math.cos(i / 7) * 20;
    logs.push({
      timestamp: t.toISOString(),
      podState: podState(cpu, mem),
      backendLogs: [`[INFO] Health OK at ${t.toISOString()}`],
      frontendLogs: [`[INFO] Page views stable`],
      seeded: true,
    });
  }

  await logging.deleteMany({ seeded: true });
  await logging.insertMany(logs);
  console.log(`Inserted ${logs.length} cluster_logs documents.`);

  const demoId = "INC-DEMO001";
  await tracker.updateOne(
    { _id: demoId },
    {
      $set: {
        _id: demoId,
        incident_id: demoId,
        target_repo: "k8s",
        status: "resolved",
        anomaly_type: "oom_killed",
        raw_log_summary: "Seeded demo incident for dashboard",
        pr_url: "https://github.com/demo/zeroscale/pull/seed-001",
        attempt_count: 1,
        created_at: new Date(now.getTime() - 3600000),
        updated_at: now,
        resolved_at: now,
        timeline: [
          {
            step: "Incident Created",
            description: "Seeded demo incident",
            status: "ok",
            timestamp: new Date(now.getTime() - 3600000),
            duration_ms: 0,
            data: {},
          },
          {
            step: "Finalize_PR",
            description: "Demo incident resolved",
            status: "ok",
            timestamp: now,
            duration_ms: 0,
            data: {},
          },
        ],
      },
    },
    { upsert: true }
  );
  console.log(`Upserted demo issue ${demoId} in aiops_tracker.`);

  await client.close();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
