import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createIncident } from "../api.js";

export default function AddIncident() {
  const [form, setForm] = useState({ title: "", description: "", severity: "medium" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createIncident(form);
      navigate("/incidents");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h1>Add Incident</h1>
      <form className="form" onSubmit={submit}>
        <label>Title</label>
        <input name="title" value={form.title} onChange={onChange} maxLength={150} placeholder="e.g. Phishing email reported" />

        <label>Description</label>
        <textarea name="description" rows="5" value={form.description} onChange={onChange} placeholder="What happened?" />

        <label>Severity</label>
        <select name="severity" value={form.severity} onChange={onChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        {error && <p className="error">{error}</p>}
        <button type="submit">Save incident</button>
      </form>
    </>
  );
}
