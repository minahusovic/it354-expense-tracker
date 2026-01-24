import React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { findUserByEmail } from "../api/api";


const AuthContext = createContext(undefined);

const STORAGE_KEY = "it354_auth_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  async function login(email, password) {
    if (!email || !password) return false;

    // ADMIN login
    if (email === "admin@test.com" && password === "admin123") {
      setUser({
        id: 1,
        email,
        role: "admin",
      });
      return true;
    }

    // USER login iz baze
    const foundUser = await findUserByEmail(email);

    if (!foundUser) return false;
    if (foundUser.password !== password) return false;

    setUser({
      id: foundUser.id,
      email: foundUser.email,
      role: foundUser.role,
    });

    return true;
  }

  function logout() {
    setUser(null);
  }

  const value = useMemo(() => ({ user, login, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error("useAuth mora biti korišćen unutar <AuthProvider>.");
  }
  return ctx;
}

