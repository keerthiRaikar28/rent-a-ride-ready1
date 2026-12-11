import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg, img, CITIES } from "../api";

export default function Vehicles() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ q: "", type: "", location: "", maxPrice: "", sort: "", start: "", end: "" });
  const [state, setState] = useState("loading");

  const load = async () => {
    setState("loading");
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      setList((await api.get("/vehicles", { params })).data);
      setState("ready");
    } catch (e) { setState(errMsg(e)); }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const qs = f.start && f.end ? `?start=${f.start}&end=${f.end}` : "";

  return (
    <>
      <h1>Find a vehicle</h1>
      <form className="filters" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input placeholder="Search by name" value={f.q} onChange={set("q")} />
        <select value={f.type} onChange={set("type")}>
          <option value="">All types</option><option value="bike">Bike</option><option value="scooter">Scooter</option>
          <option value="car">Car</option><option value="suv">SUV</option>
        </select>
        <select value={f.location} onChange={set("location")}>
          <option value="">Any city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" placeholder="Max price/day" value={f.maxPrice} onChange={set("maxPrice")} />
        <select value={f.sort} onChange={set("sort")}>
          <option value="">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
        </select>
        <input type="date" aria-label="Pick-up date" value={f.start} onChange={set("start")} />
        <input type="date" aria-label="Return date" value={f.end} onChange={set("end")} />
        <button className="btn">Search</button>
      </form>

      {state === "loading" && <p className="muted">Loading vehicles...</p>}
      {state !== "loading" && state !== "ready" && <p className="error">{state}</p>}
      {state === "ready" && list.length === 0 && <p className="muted">No vehicles match. Try other dates or a wider price range.</p>}

      <div className="grid">
        {list.map((v) => (
          <article className="card" key={v._id}>
            <img src={img(v.image)} alt={v.name} />
            <div className="card-body">
              <h3>{v.name}</h3>
              <p className="muted">{v.type} · {v.seats} seats · {v.fuel} · {v.location}</p>
              <div className="row">
                <strong>₹{v.pricePerDay}<small>/day</small></strong>
                <Link className="btn small" to={`/book/${v._id}${qs}`}>Book</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
