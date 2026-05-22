const { MongoClient } = require("mongodb");

const LOG_URI = process.env.LOG_DB_URI || "mongodb://localhost:27017";
const LOG_DB = process.env.LOG_DB_NAME || "ai_logging";
const LOG_COLL = process.env.LOG_COLLECTION || "cluster_logs";

const CHAOS_SCENARIOS = {
  "health-fail": {
    signal: "🚨 CHAOS: Health check set to fail",
    podStatus: "CrashLoopBackOff",
    cpuUsage: "450m",
    cpuLimit: "500m",
    memUsage: "380Mi",
    memLimit: "512Mi",
  },
  oom: {
    signal: "OOMKilled",
    podStatus: "OOMKilled",
    cpuUsage: "200m",
    cpuLimit: "500m",
    memUsage: "512Mi",
    memLimit: "512Mi",
  },
  "cpu-loop": {
    signal: "🚨 CHAOS: CPU Loop Triggered - Event loop frozen",
    podStatus: "Running",
    cpuUsage: "490m",
    cpuLimit: "500m",
    memUsage: "200Mi",
    memLimit: "512Mi",
  },
  "500-error": {
    signal: "🚨 CHAOS: Simulated 500 Internal Server Error backend response",
    podStatus: "Running",
    cpuUsage: "300m",
    cpuLimit: "500m",
    memUsage: "256Mi",
    memLimit: "512Mi",
  },
  "scale-down": {
    signal: "Traffic reduced significantly for backend service",
    podStatus: "Running",
    cpuUsage: "50m",
    cpuLimit: "500m",
    memUsage: "128Mi",
    memLimit: "512Mi",
  },
};

function buildPodState(scenario) {
  return [
    {
      Pod_Name: "cummins-backend-7d4f8b9c6-abc12",
      Deployment_Name: "cummins-backend",
      Status: scenario.podStatus,
      CPU_Usage: scenario.cpuUsage,
      CPU_Limit: scenario.cpuLimit,
      Memory_Usage: scenario.memUsage,
      Memory_Limit: scenario.memLimit,
    },
    {
      Pod_Name: "cummins-frontend-6c2a1b0d9-xyz99",
      Deployment_Name: "cummins-frontend",
      Status: "Running",
      CPU_Usage: "30m",
      CPU_Limit: "100m",
      Memory_Usage: "64Mi",
      Memory_Limit: "256Mi",
    },
  ];
}

async function writeClusterLog(scenarioKey, extra = {}) {
  const scenario = CHAOS_SCENARIOS[scenarioKey];
  if (!scenario) {
    throw new Error(`Unknown chaos scenario: ${scenarioKey}`);
  }

  const client = new MongoClient(LOG_URI);
  try {
    await client.connect();
    const col = client.db(LOG_DB).collection(LOG_COLL);
    const doc = {
      timestamp: new Date().toISOString(),
      podState: buildPodState(scenario),
      backendLogs: [
        scenario.signal,
        `CHAOS injection: ${scenarioKey}`,
        ...(extra.messages || []),
      ],
      frontendLogs: extra.frontendLogs || [],
      chaos: { type: scenarioKey, injectedAt: new Date().toISOString() },
    };
    const result = await col.insertOne(doc);
    return { insertedId: result.insertedId, scenario: scenarioKey, signal: scenario.signal };
  } finally {
    await client.close();
  }
}

module.exports = { writeClusterLog, CHAOS_SCENARIOS };
