import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function MyBookings() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");

  const load = () => api.get("/bookings/mine").then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try { await api.patch(`/bookings/${id}/cancel`); load(); } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <>
      <h1>My bookings</h1>
      {err && <p className="error">{err}</p>}
      {rows === null && !err && <p className="muted">Loading...</p>}
      {rows?.length === 0 && <p className="muted">No bookings yet. Pick a vehicle to get started.</p>}
      <div className="list">
        {rows?.map((b) => (
          <div className="item" key={b._id}>
            <div>
              <h3>{b.vehicle?.name || "Vehicle removed"}</h3>
              <p className="muted">{fmt(b.startDate)} to {fmt(b.endDate)} · {b.pickup} → {b.drop}</p>
            </div>
            <div className="right">
              <strong>₹{b.totalPrice}</strong>
              <span className={`tag ${b.status}`}>{b.status}</span>
              {b.status === "confirmed" && <button className="link" onClick={() => cancel(b._id)}>Cancel</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
