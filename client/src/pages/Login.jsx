import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { errMsg } from "../api";

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const dest = (u) => (u?.role === "admin" ? "/admin" : u?.role === "vendor" ? "/vendor" : "/");
  if (user) return <Navigate to={dest(user)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await login(f.email, f.password); }
    catch (e) { setErr(errMsg(e)); }
    setBusy(false);
  };

  return (
    <div className="auth">
      <div className="auth-art">
        <h1>Pick it up.<br />Ride it out.</h1>
        <p>Bikes, scooters, cars and SUVs, booked by the day.</p>
      </div>
      <form className="panel" onSubmit={submit}>
        <h2>Log in</h2>
        {err && <p className="error">{err}</p>}
        <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Password<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        <button className="btn" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
        <p className="muted">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
