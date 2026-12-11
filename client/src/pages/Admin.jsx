import { useEffect, useState } from "react";
import api, { errMsg, img } from "../api";

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Admin() {
  const [tab, setTab] = useState("vehicles");
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const [s, v, u, b] = await Promise.all([api.get("/admin/stats"), api.get("/vehicles/all"), api.get("/admin/users"), api.get("/bookings")]);
      setStats(s.data); setVehicles(v.data); setUsers(u.data); setBookings(b.data);
    } catch (e) { setErr(errMsg(e)); }
  };
  useEffect(() => { load(); }, []);
  const act = async (fn) => { setErr(""); try { await fn(); load(); } catch (e) { setErr(errMsg(e)); } };
  const ask = (m, fn) => window.confirm(m) && act(fn);

  const vendors = users.filter((u) => u.role === "vendor");
  const customers = users.filter((u) => u.role === "user");

  return (
    <>
      <h1>Admin</h1>
      {err && <p className="error">{err}</p>}
      {stats && (
        <div className="stats">
          <div><strong>{stats.bookings}</strong>Active bookings</div>
          <div><strong>₹{stats.revenue}</strong>Booked value</div>
          <div><strong>{stats.vehicles}</strong>Live vehicles</div>
          <div><strong>{stats.pendingVehicles}</strong>Vehicles to review</div>
          <div><strong>{stats.pendingVendors}</strong>Vendors to review</div>
          <div><strong>{stats.users}</strong>Customers</div>
        </div>
      )}
      <div className="tabs">
        {["vehicles", "vendors", "users", "bookings"].map((t) => (
          <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      <div className="list">
        {tab === "vehicles" && vehicles.map((v) => (
          <div className="item" key={v._id}>
            <img className="thumb" src={img(v.image)} alt="" />
            <div className="grow"><h3>{v.name}</h3><p className="muted">{v.type} · {v.location} · ₹{v.pricePerDay}/day · by {v.owner?.name}</p></div>
            <div className="right">
              <span className={`tag ${v.status}`}>{v.status}</span>
              {v.status !== "approved" && <button className="link" onClick={() => act(() => api.patch(`/vehicles/${v._id}/status`, { status: "approved" }))}>Approve</button>}
              {v.status !== "rejected" && <button className="link" onClick={() => act(() => api.patch(`/vehicles/${v._id}/status`, { status: "rejected" }))}>Reject</button>}
              <button className="link danger" onClick={() => ask("Delete this vehicle?", () => api.delete(`/vehicles/${v._id}`))}>Delete</button>
            </div>
          </div>
        ))}

        {tab === "vendors" && vendors.map((u) => (
          <div className="item" key={u._id}>
            <div className="grow"><h3>{u.name}</h3><p className="muted">{u.email}</p></div>
            <div className="right">
              <span className={`tag ${u.vendorStatus}`}>{u.vendorStatus}</span>
              {u.vendorStatus !== "approved" && <button className="link" onClick={() => act(() => api.patch(`/admin/vendors/${u._id}`, { status: "approved" }))}>Approve</button>}
              {u.vendorStatus !== "rejected" && <button className="link" onClick={() => act(() => api.patch(`/admin/vendors/${u._id}`, { status: "rejected" }))}>Reject</button>}
              <button className="link danger" onClick={() => ask("Remove this vendor and all their vehicles?", () => api.delete(`/admin/users/${u._id}`))}>Remove</button>
            </div>
          </div>
        ))}

        {tab === "users" && customers.map((u) => (
          <div className="item" key={u._id}>
            <div className="grow"><h3>{u.name}</h3><p className="muted">{u.email}</p></div>
            <button className="link danger" onClick={() => ask("Remove this user?", () => api.delete(`/admin/users/${u._id}`))}>Remove</button>
          </div>
        ))}

        {tab === "bookings" && bookings.map((b) => (
          <div className="item" key={b._id}>
            <div className="grow"><h3>{b.vehicle?.name || "Vehicle removed"}</h3><p className="muted">{b.user?.name} · {fmt(b.startDate)} to {fmt(b.endDate)} · {b.pickup} → {b.drop}</p></div>
            <div className="right">
              <strong>₹{b.totalPrice}</strong><span className={`tag ${b.status}`}>{b.status}</span>
              {b.status === "confirmed" && <button className="link danger" onClick={() => ask("Cancel this booking?", () => api.patch(`/bookings/${b._id}/cancel`))}>Cancel</button>}
            </div>
          </div>
        ))}
        {tab === "vendors" && vendors.length === 0 && <p className="muted">No vendors yet.</p>}
        {tab === "users" && customers.length === 0 && <p className="muted">No customers yet.</p>}
        {tab === "bookings" && bookings.length === 0 && <p className="muted">No bookings yet.</p>}
      </div>
    </>
  );
}
