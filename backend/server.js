const express = require("express");
const cors = require("cors");
const { pool, init } = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const SEVERITIES = ["low", "medium", "high", "critical"];
const STATUSES = ["open", "investigating", "resolved"];

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// List (with optional filters)
app.get("/api/incidents", async (req, res) => {
  try {
    const { severity, status, q } = req.query;
    const conds = [];
    const vals = [];
    if (severity) { vals.push(severity); conds.push(`severity = $${vals.length}`); }
    if (status)   { vals.push(status);   conds.push(`status = $${vals.length}`); }
    if (q)        { vals.push(`%${q}%`); conds.push(`title ILIKE $${vals.length}`); }
    const where = conds.length ? "WHERE " + conds.join(" AND ") : "";
    const r = await pool.query(
      `SELECT * FROM incidents ${where} ORDER BY created_at DESC`,
      vals
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// Stats for dashboard
app.get("/api/stats", async (req, res) => {
  try {
    const bySeverity = await pool.query(
      "SELECT severity, COUNT(*)::int AS count FROM incidents GROUP BY severity"
    );
    const byStatus = await pool.query(
      "SELECT status, COUNT(*)::int AS count FROM incidents GROUP BY status"
    );
    res.json({ bySeverity: bySeverity.rows, byStatus: byStatus.rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// Create
app.post("/api/incidents", async (req, res) => {
  const { title, description, severity = "medium" } = req.body;
  if (!title || !title.trim())
    return res.status(400).json({ error: "Title is required" });
  if (!SEVERITIES.includes(severity))
    return res.status(400).json({ error: "Invalid severity" });
  try {
    const r = await pool.query(
      "INSERT INTO incidents (title, description, severity) VALUES ($1,$2,$3) RETURNING *",
      [title.trim(), description || "", severity]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// Update status
app.put("/api/incidents/:id", async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status))
    return res.status(400).json({ error: "Invalid status" });
  try {
    const r = await pool.query(
      "UPDATE incidents SET status=$1 WHERE id=$2 RETURNING *",
      [status, req.params.id]
    );
    if (!r.rows.length) return res.status(404).json({ error: "Not found" });
    res.json(r.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete
app.delete("/api/incidents/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM incidents WHERE id=$1", [req.params.id]);
    res.status(204).end();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;

// Retry until DB is ready
async function start(retries = 15) {
  try {
    await init();
    app.listen(PORT, () => console.log(`API running on port ${PORT}`));
  } catch (e) {
    if (retries === 0) throw e;
    console.log("DB not ready, retrying in 2s...");
    setTimeout(() => start(retries - 1), 2000);
  }
}
start();
