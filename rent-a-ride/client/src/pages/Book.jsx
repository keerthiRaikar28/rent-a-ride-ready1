import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import api, { errMsg, img, CITIES } from "../api";

const today = () => new Date().toISOString().slice(0, 10);

export default function Book() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [v, setV] = useState(null);
  const [start, setStart] = useState(sp.get("start") || today());
  const [end, setEnd] = useState(sp.get("end") || today());
  const [drop, setDrop] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get(`/vehicles/${id}`).then((r) => setV(r.data)).catch((e) => setErr(errMsg(e))); }, [id]);

  const days = Math.max(0, Math.round((new Date(end) - new Date(start)) / 86400000) + 1);
  const total = v ? days * v.pricePerDay : 0;

  const confirm = async () => {
    setBusy(true); setErr("");
    try {
      await api.post("/bookings", { vehicleId: id, startDate: start, endDate: end, pickup: v.location, drop: drop || v.location });
      nav("/my-bookings");
    } catch (e) { setErr(errMsg(e)); }
    setBusy(false);
  };

  if (!v) return err ? <p className="error">{err}</p> : <p className="muted">Loading...</p>;

  return (
    <div className="book">
      <img src={img(v.image)} alt={v.name} />
      <div className="panel">
        <h2>{v.name}</h2>
        <p className="muted">{v.type} · {v.seats} seats · {v.fuel} · {v.location}</p>
        <label>Pick-up city<input disabled value={v.location} /></label>
        <label>Drop-off city<select value={drop || v.location} onChange={(e) => setDrop(e.target.value)}>{[v.location, ...CITIES.filter((c) => c !== v.location)].map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Pick-up date<input type="date" min={today()} value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>Return date<input type="date" min={start} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <p className="total">{days} day{days === 1 ? "" : "s"} × ₹{v.pricePerDay} = <strong>₹{total}</strong></p>
        {err && <p className="error">{err}</p>}
        <button className="btn" disabled={busy || days < 1} onClick={confirm}>{busy ? "Booking..." : "Confirm booking"}</button>
      </div>
    </div>
  );
}
