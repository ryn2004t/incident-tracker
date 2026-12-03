import { useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Incidents from "./pages/Incidents.jsx";
import AddIncident from "./pages/AddIncident.jsx";

export default function App() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <header className="navbar">
        <div className="brand">🛡️ Security Incident Tracker</div>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">
          ☰
        </button>
        <nav className={open ? "links open" : "links"}>
          <NavLink to="/" end onClick={close}>Dashboard</NavLink>
          <NavLink to="/incidents" onClick={close}>Incidents</NavLink>
          <NavLink to="/add" onClick={close}>Add Incident</NavLink>
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/add" element={<AddIncident />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
