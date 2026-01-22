import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerSchema } from "../validation/registerSchema";
import { findUserByEmail, registerUser } from "../api/api";

export default function Register() {
  const navigate = useNavigate();
  const [err, setErr] = useState("");
  const [okMsg, setOkMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(registerSchema),
  });

  async function onSubmit(data) {
    setErr("");
    setOkMsg("");

    const existing = await findUserByEmail(data.email.trim());
    if (existing) {
      setErr("Korisnik sa tim email-om već postoji.");
      return;
    }

    await registerUser({
      email: data.email.trim(),
      password: data.password,
      role: "user",
      createdAt: new Date().toISOString(),
    });

    setOkMsg("Registracija uspešna. Sada se prijavi.");
    reset();
    setTimeout(() => navigate("/login"), 600);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="card">
        <h1 className="text-2xl font-bold mb-1">Registracija</h1>
        <p className="text-sm text-gray-600 mb-6">
          Kreirajte nalog da biste koristili aplikaciju.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <div className="grid gap-1">
            <label className="label">Email</label>
            <input className="input" placeholder="npr. mina@gmail.com" {...register("email")} />
            {errors.email && <div className="error">{errors.email.message}</div>}
          </div>

          <div className="grid gap-1">
            <label className="label">Lozinka</label>
            <input className="input" type="password" placeholder="Unesi lozinku" {...register("password")} />
            {errors.password && <div className="error">{errors.password.message}</div>}
          </div>

          <div className="grid gap-1">
            <label className="label">Potvrdi lozinku</label>
            <input
              className="input"
              type="password"
              placeholder="Ponovi lozinku"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && <div className="error">{errors.confirmPassword.message}</div>}
          </div>

          {err && <div className="error">{err}</div>}
          {okMsg && <div className="text-sm text-green-700">{okMsg}</div>}

          <button type="submit" className="btn-primary w-full">
            Registruj se
          </button>

          <button type="button" className="btn w-full" onClick={() => navigate("/login")}>
            Imam nalog → Prijava
          </button>
        </form>
      </div>
    </div>
  );
}
