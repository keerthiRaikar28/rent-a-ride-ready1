import { useEffect, useState } from "react";
import api, { errMsg, img, CITIES } from "../api";
import { useAuth } from "../AuthContext";

const empty = { name: "", type: "car", seats: 4, fuel: "Petrol", pricePerDay: "", location: CITIES[0], imageUrl: "" };
const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Vendor() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [f, setF] = useState(empty);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const approved = user.vendorStatus === "approved";

  const load = async () => {
    try {
      const [v, b] = await Promise.all([api.get("/vehicles/mine"), api.get("/bookings/vendor")]);
      setVehicles(v.data); setBookings(b.data);
    } catch (e) { setErr(errMsg(e)); }
  };
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault(); setErr(""); setMsg("");
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("image", file);
    try {
      await api.post("/vehicles", fd);
      setF(empty); setFile(null); e.target.reset(); setMsg("Vehicle submitted. It goes live once an admin approves it."); load();
    } catch (e) { setErr(errMsg(e)); }
  };

  const act = async (fn) => { try { await fn(); load(); } catch (e) { setErr(errMsg(e)); } };

  return (
    <>
      <h1>Vendor dashboard</h1>
      {user.vendorStatus !== "approved" && (
        <p className={user.vendorStatus === "rejected" ? "error" : "notice"}>
          {user.vendorStatus === "rejected"
            ? "Your vendor application was rejected. Contact support for details."
            : "Your account is waiting for admin approval. You can list vehicles once it's approved."}
        </p>
      )}
      {msg && <p className="ok">{msg}</p>}{err && <p className="error">{err}</p>}

      {approved && (
        <form className="panel wide" onSubmit={add}>
          <h2>List a vehicle</h2>
          <div className="form-grid">
            <input required placeholder="Name (e.g. Hyundai i20)" value={f.name} onChange={set("name")} />
            <select value={f.type} onChange={set("type")}><option value="bike">Bike</option><option value="scooter">Scooter</option><option value="car">Car</option><option value="suv">SUV</option></select>
            <input type="number" min="1" placeholder="Seats" value={f.seats} onChange={set("seats")} />
            <input placeholder="Fuel" value={f.fuel} onChange={set("fuel")} />
            <input required type="number" min="1" placeholder="Price per day (₹)" value={f.pricePerDay} onChange={set("pricePerDay")} />
            <select value={f.location} onChange={set("location")}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} aria-label="Upload photo" />
            <input placeholder="...or image URL" value={f.imageUrl} onChange={set("imageUrl")} />
          </div>
          <button className="btn">Submit for approval</button>
        </form>
      )}

      <h2>My vehicles ({vehicles.length})</h2>
      {vehicles.length === 0 && <p className="muted">No vehicles yet.</p>}
      <div className="list">
        {vehicles.map((v) => (
          <div className="item" key={v._id}>
            <img className="thumb" src={img(v.image)} alt="" />
            <div className="grow"><h3>{v.name}</h3><p className="muted">{v.type} · {v.location} · ₹{v.pricePerDay}/day</p></div>
            <div className="right">
              <span className={`tag ${v.status}`}>{v.status}</span>
              {v.status === "approved" && <button className="link" onClick={() => act(() => api.patch(`/vehicles/${v._id}/availability`))}>{v.available ? "Pause" : "Resume"}</button>}
              <button className="link danger" onClick={() => window.confirm("Remove this vehicle?") && act(() => api.delete(`/vehicles/${v._id}`))}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      <h2>Bookings on my vehicles ({bookings.length})</h2>
      {bookings.length === 0 && <p className="muted">No bookings yet.</p>}
      <div className="list">
        {bookings.map((b) => (
          <div className="item" key={b._id}>
            <div className="grow"><h3>{b.vehicle?.name || "Vehicle removed"}</h3><p className="muted">{b.user?.name} ({b.user?.email}) · {fmt(b.startDate)} to {fmt(b.endDate)}</p></div>
            <div className="right"><strong>₹{b.totalPrice}</strong><span className={`tag ${b.status}`}>{b.status}</span></div>
          </div>
        ))}
      </div>
    </>
  );
}
