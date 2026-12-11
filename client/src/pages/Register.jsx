import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { errMsg } from "../api";

export default function Register() {
  const { user, register } = useAuth();
  const [f, setF] = useState({ name: "", email: "", password: "", role: "user" });
  const [err, setErr] = useState("");
  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr("");
    try { await register(f.name, f.email, f.password, f.role); }
    catch (e) { setErr(errMsg(e)); }
  };

  return (
    <div className="auth">
      <div className="auth-art">
        <h1>Your next ride is two taps away.</h1>
        <p>Rent a vehicle, or list your own and earn from it.</p>
      </div>
      <form className="panel" onSubmit={submit}>
        <h2>Create account</h2>
        {err && <p className="error">{err}</p>}
        <label>I want to<select value={f.role} onChange={set("role")}><option value="user">Rent vehicles</option><option value="vendor">List my vehicles (vendor)</option></select></label>
        <label>Full name<input required value={f.name} onChange={set("name")} /></label>
        <label>Email<input type="email" required value={f.email} onChange={set("email")} /></label>
        <label>Password (6+ characters)<input type="password" minLength={6} required value={f.password} onChange={set("password")} /></label>
        <button className="btn">Create account</button>
        {f.role === "vendor" && <p className="muted">Vendor accounts can list vehicles once an admin approves them.</p>}
        <p className="muted">Have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
