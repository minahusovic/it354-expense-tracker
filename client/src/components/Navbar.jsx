import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useEffect, useState } from "react";

function NavLink({ to, children }) {
  const { pathname } = useLocation();
  const active = pathname === to;

  return (
    <Link
      to={to}
      className={
        "rounded-xl px-3 py-2 text-sm transition " +
        (active
          ? "text-indigo-600 font-semibold dark:text-indigo-300"
          : "text-gray-900 font-normal hover:text-indigo-700 dark:text-gray-200 dark:hover:text-indigo-300")
      }
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const dark = saved === "dark";
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  function toggleTheme() {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  }

  return (
    <div className="sticky top-0 z-10 border-b bg-white dark:bg-gray-950 dark:border-gray-800">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link to="/" className="text-lg font-bold text-gray-900 dark:text-gray-100">
          Expense Tracker
        </Link>

        <div className="flex items-center gap-2">
          {!user && (
            <>
              <NavLink to="/login">Prijava</NavLink>
              <NavLink to="/register">Registracija</NavLink>
            </>
          )}

          {user && (
            <>
              <NavLink to="/expenses">Troškovi</NavLink>
              {user.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={toggleTheme} className="btn" title="Tema">
            {isDark ? "☀️" : "🌙"}
          </button>

          {user && (
            <>
              <div className="hidden sm:block text-sm text-gray-700 dark:text-gray-300">
                {user.email} <span className="text-gray-400">({user.role})</span>
              </div>

              <button onClick={logout} className="btn-primary">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}





