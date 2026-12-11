import { Routes, Route, Navigate, Link, NavLink } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Vehicles from "./pages/Vehicles";
import Book from "./pages/Book";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import Vendor from "./pages/Vendor";
import Admin from "./pages/Admin";

const home = (u) => (u?.role === "admin" ? "/admin" : u?.role === "vendor" ? "/vendor" : "/");

const Private = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={home(user)} replace />;
  return children;
};

function Nav() {
  const { user, logout } = useAuth();
  return (
    <header className="nav">
      <Link to={home(user)} className="brand">Rent<span>a</span>Ride</Link>
      <nav>
        {user?.role === "user" && <><NavLink to="/" end>Vehicles</NavLink><NavLink to="/my-bookings">My bookings</NavLink></>}
        {user?.role === "vendor" && <NavLink to="/vendor">My vehicles</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        {user && <NavLink to="/profile">Profile</NavLink>}
        {user ? <button className="link" onClick={logout}>Log out</button> : <NavLink to="/login">Log in</NavLink>}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <main className="wrap">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Private role="user"><Vehicles /></Private>} />
          <Route path="/book/:id" element={<Private role="user"><Book /></Private>} />
          <Route path="/my-bookings" element={<Private role="user"><MyBookings /></Private>} />
          <Route path="/vendor" element={<Private role="vendor"><Vendor /></Private>} />
          <Route path="/admin" element={<Private role="admin"><Admin /></Private>} />
          <Route path="/profile" element={<Private><Profile /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
