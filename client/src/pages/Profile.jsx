import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import { useAuth } from "../AuthContext";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState(user.name);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const save = async (e) => {
    e.preventDefault(); setErr(""); setMsg("");
    try { setUser((await api.put("/users/me", { name })).data); setMsg("Profile saved"); }
    catch (e) { setErr(errMsg(e)); }
  };

  const del = async () => {
    if (!window.confirm("Delete your account? This can't be undone.")) return;
    try { await api.delete("/users/me"); logout(); nav("/login"); } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <form className="panel narrow" onSubmit={save}>
      <h2>Your profile</h2>
      {msg && <p className="ok">{msg}</p>}{err && <p className="error">{err}</p>}
      <label>Name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Email<input disabled value={user.email} /></label>
      <p className="muted">Role: {user.role}{user.role === "vendor" ? ` (${user.vendorStatus})` : ""}</p>
      <button className="btn">Save changes</button>
      {user.role !== "admin" && <p><button type="button" className="link danger" onClick={del}>Delete my account</button></p>}
    </form>
  );
}
