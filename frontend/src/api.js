const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const getStats = () => request("/stats");

export const getIncidents = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => v && params.append(k, v));
  const qs = params.toString();
  return request("/incidents" + (qs ? "?" + qs : ""));
};

export const createIncident = (body) =>
  request("/incidents", { method: "POST", body: JSON.stringify(body) });

export const updateStatus = (id, status) =>
  request(`/incidents/${id}`, { method: "PUT", body: JSON.stringify({ status }) });

export const deleteIncident = (id) =>
  request(`/incidents/${id}`, { method: "DELETE" });
