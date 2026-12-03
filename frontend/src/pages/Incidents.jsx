import { useEffect, useState } from "react";
import { deleteIncident, getIncidents, updateStatus } from "../api.js";

export default function Incidents() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ q: "", severity: "", status: "" });
  const [error, setError] = useState("");

  const load = () =>
    getIncidents(filters).then(setItems).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [filters]);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const changeStatus = async (id, status) => {
    await updateStatus(id, status);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this incident?")) return;
    await deleteIncident(id);
    load();
  };

  return (
    <>
      <h1>Incidents</h1>

      <div className="filters">
        <input name="q" placeholder="Search by title..." value={filters.q} onChange={onChange} />
        <select name="severity" value={filters.severity} onChange={onChange}>
          <option value="">All severities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <select name="status" value={filters.status} onChange={onChange}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {items.length === 0 && <p className="muted">No incidents found.</p>}

      <div className="list">
        {items.map((i) => (
          <div className="incident" key={i.id}>
            <div className="incident-head">
              <strong>{i.title}</strong>
              <span className={`badge ${i.severity}`}>{i.severity}</span>
            </div>
            {i.description && <p>{i.description}</p>}
            <div className="incident-foot">
              <small className="muted">{new Date(i.created_at).toLocaleString()}</small>
              <div className="actions">
                <select value={i.status} onChange={(e) => changeStatus(i.id, e.target.value)}>
                  <option value="open">Open</option>
                  <option value="investigating">Investigating</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button className="danger" onClick={() => remove(i.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
