import { createContext, useContext, useState } from "react";
import api from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => JSON.parse(localStorage.getItem("rr_user") || "null"));

  const setUser = (u) => { localStorage.setItem("rr_user", JSON.stringify(u)); setUserState(u); };
  const save = ({ token, user }) => { localStorage.setItem("rr_token", token); setUser(user); };

  const login = async (email, password) => save((await api.post("/auth/login", { email, password })).data);
  const register = async (name, email, password, role) => save((await api.post("/auth/register", { name, email, password, role })).data);
  const logout = () => { localStorage.removeItem("rr_token"); localStorage.removeItem("rr_user"); setUserState(null); };

  return <AuthContext.Provider value={{ user, setUser, login, register, logout }}>{children}</AuthContext.Provider>;
}
