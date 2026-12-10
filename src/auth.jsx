import { createContext, useContext, useState } from "react";
import { api, getToken, setToken } from "./api.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const ROLE = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
const ID =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
const NAME = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";

// بيقرأ الدور والـ ID والاسم من الـ Token
function parse(token) {
  try {
    const p = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    const r = p[ROLE] ?? p.role;
    return {
      role: Array.isArray(r) ? r[0] : r,
      id: p[ID] ?? p.sub,
      name: p[NAME] ?? p.unique_name ?? p.name ?? "",
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    getToken() ? parse(getToken()) : null,
  );

  const login = async (username, password) => {
    // لو رابط الـ Login أو شكل الرد مختلف عندك، عدّل هنا بس
    const data = await api("/auth/login", {
      method: "POST",
      body: { username, password },
    });
    const token = data.token ?? data.accessToken;
    setToken(token);
    setUser(parse(token));
  };
  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>
  );
}
