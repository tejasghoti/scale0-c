import React, { useState } from "react";
import API from "../services/api";

const SCENARIOS = [
  { key: "health-fail", label: "Health Check Fail" },
  { key: "oom", label: "OOM Killed" },
  { key: "cpu-loop", label: "CPU Loop" },
  { key: "500-error", label: "500 Error" },
  { key: "scale-down", label: "Scale Down" },
];

export default function OpsPanel() {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const inject = async (scenario) => {
    setLoading(true);
    setStatus("");
    try {
      const { data } = await API.post(`/chaos/${scenario}`);
      setStatus(`✅ ${data.signal} — poller will trigger AI pipeline shortly.`);
    } catch (err) {
      setStatus(`❌ ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ops-panel" style={{ marginBottom: "2rem", padding: "1rem", border: "1px solid #333", borderRadius: "8px" }}>
      <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>AIOps Chaos Injector (Dev)</h2>
      <p style={{ fontSize: "0.85rem", opacity: 0.8, marginBottom: "1rem" }}>
        Writes cluster telemetry to MongoDB. The AI poller detects anomalies and runs self-healing.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {SCENARIOS.map((s) => (
          <button
            key={s.key}
            type="button"
            disabled={loading}
            onClick={() => inject(s.key)}
            style={{ padding: "0.4rem 0.8rem", cursor: loading ? "wait" : "pointer" }}
          >
            {s.label}
          </button>
        ))}
      </div>
      {status && <p style={{ marginTop: "1rem", fontSize: "0.85rem" }}>{status}</p>}
    </section>
  );
}
