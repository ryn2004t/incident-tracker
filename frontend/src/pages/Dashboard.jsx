import { useEffect, useState } from "react";
import { getStats } from "../api.js";

const SEVERITIES = ["low", "medium", "high", "critical"];
const STATUSES = ["open", "investigating", "resolved"];

function countOf(rows, key, value) {
  const row = rows.find((r) => r[key] === value);
  return row ? row.count : 0;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getStats().then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const total = stats.bySeverity.reduce((s, r) => s + r.count, 0);
  const max = Math.max(1, ...SEVERITIES.map((s) => countOf(stats.bySeverity, "severity", s)));

  return (
    <>
      <h1>Dashboard</h1>
      <p className="muted">Overview of all recorded security incidents.</p>

      <div className="cards">
        <div className="card"><span className="big">{total}</span><span>Total incidents</span></div>
        {STATUSES.map((s) => (
          <div className="card" key={s}>
            <span className="big">{countOf(stats.byStatus, "status", s)}</span>
            <span style={{ textTransform: "capitalize" }}>{s}</span>
          </div>
        ))}
      </div>

      <h2>By severity</h2>
      <div className="bars">
        {SEVERITIES.map((s) => {
          const c = countOf(stats.bySeverity, "severity", s);
          return (
            <div className="bar-row" key={s}>
              <span className="bar-label">{s}</span>
              <div className="bar-track">
                <div className={`bar-fill ${s}`} style={{ width: `${(c / max) * 100}%` }} />
              </div>
              <span className="bar-count">{c}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}
