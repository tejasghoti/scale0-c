const express = require("express");
const router = express.Router();
const { writeClusterLog, CHAOS_SCENARIOS } = require("../utils/clusterLogs");
const Log = require("../models/Log");

router.get("/", (req, res) => {
  res.json({
    scenarios: Object.keys(CHAOS_SCENARIOS),
    usage: "POST /api/chaos/:scenario — e.g. health-fail, oom, cpu-loop, 500-error, scale-down",
  });
});

router.post("/:scenario", async (req, res) => {
  const { scenario } = req.params;
  try {
    const clusterResult = await writeClusterLog(scenario, {
      messages: req.body?.messages,
      frontendLogs: req.body?.frontendLogs,
    });

    const appLog = await Log.create({
      timestamp: new Date(),
      alert_type: `chaos_${scenario}`,
      severity: "critical",
      service: "chaos-injector",
      message: clusterResult.signal,
      metadata: { scenario, clusterLogId: String(clusterResult.insertedId) },
    });

    console.log("🚨 CHAOS INJECTED:", scenario, clusterResult.signal);

    res.json({
      success: true,
      scenario,
      signal: clusterResult.signal,
      clusterLogId: clusterResult.insertedId,
      appLogId: appLog._id,
      hint: "Poller will pick this up within ~10s and trigger the AI pipeline.",
    });
  } catch (err) {
    console.error("Chaos injection failed:", err);
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
