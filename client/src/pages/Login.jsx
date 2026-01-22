import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  function onSubmit(e) {
    e.preventDefault();
    setErr("");

    const ok = login(email.trim(), password);
    if (!ok) {
      setErr("Neispravni kredencijali.");
      return;
    }

    navigate("/expenses");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="card">
        <h1 className="text-2xl font-bold mb-1">Prijava</h1>
        <p className="text-sm text-gray-600 mb-6">
          Prijavi se da nastaviš u aplikaciju.
        </p>

        <form onSubmit={onSubmit} className="grid gap-4">
          {/* EMAIL */}
          <div className="grid gap-1">
            <label className="label">Email</label>
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="npr. admin@test.com"
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="grid gap-1">
            <label className="label">Lozinka</label>
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Unesi lozinku"
              required
            />
          </div>

          {err && <div className="error">{err}</div>}

          <button type="submit" className="btn-primary w-full">
            Uloguj se
          </button>

          <div className="text-xs text-gray-500 text-center mt-2">
            Admin test: <span className="font-medium">admin@test.com</span> / admin123
          </div>
        </form>
      </div>
    </div>
  );
}

