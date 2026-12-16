import { createContext, useState, useContext } from "react";
import type { Session } from "../types";
const AuthContext = createContext<{
  user: Session | null;
  login: (u: Session) => void;
  logout: () => void;
} | null>(null);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, set] = useState<Session | null>(() =>
    JSON.parse(localStorage.getItem("user") || "null"),
  );
  const login = (u: Session) => {
    localStorage.setItem("user", JSON.stringify(u));
    set(u);
  };
  const logout = () => {
    localStorage.removeItem("user");
    set(null);
  };
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext)!;
