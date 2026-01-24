import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getExpenses } from "../api/api";
import { catIcon, catLabel } from "../utils/categories";
import React from "react";
import { test, expect } from "vitest";

function formatRSD(value) {
  const n = Number(value || 0);
  return `${n.toLocaleString("sr-RS")} RSD`;
}

export default function Home() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [budget, setBudget] = useState(() => Number(localStorage.getItem("budgetRSD") || 0));
  const [eurRate, setEurRate] = useState(null);


  useEffect(() => {
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        const data = await getExpenses(user);
        setExpenses(Array.isArray(data) ? data : []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  useEffect(() => {
  async function loadEurRate() {
    try {
      const res = await fetch(
        "https://open.er-api.com/v6/latest/RSD"
      );
      const data = await res.json();
      setEurRate(data?.rates?.EUR || null);
    } catch (error) {
      console.error("Greška pri učitavanju EUR kursa", error);
    }
  }

  loadEurRate();
}, []);


  const totalAmount = useMemo(() => {
    return expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }, [expenses]);

  const count = expenses.length;

  const topCategory = useMemo(() => {
    if (expenses.length === 0) return "-";
    const map = new Map();
    for (const e of expenses) {
      const key = e.category || "Ostalo";
      map.set(key, (map.get(key) || 0) + Number(e.amount || 0));
    }
    let best = { k: "-", v: -1 };
    for (const [k, v] of map.entries()) {
      if (v > best.v) best = { k, v };
    }
    return best.k;
  }, [expenses]);

  const recent = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => {
      const da = a.date ? new Date(a.date).getTime() : 0;
      const db = b.date ? new Date(b.date).getTime() : 0;
      if (db !== da) return db - da;
      return Number(b.id || 0) - Number(a.id || 0);
    });
    return sorted.slice(0, 5);
  }, [expenses]);

  const monthTotal = useMemo(() => {
    const now = new Date();
    const m = now.getMonth();
    const y = now.getFullYear();
    return expenses.reduce((sum, e) => {
      const d = e.date ? new Date(e.date) : null;
      if (!d) return sum;
      if (d.getMonth() === m && d.getFullYear() === y) return sum + Number(e.amount || 0);
      return sum;
    }, 0);
  }, [expenses]);

  const avg = useMemo(() => (count ? totalAmount / count : 0), [totalAmount, count]);

  const maxExpense = useMemo(() => {
    if (!expenses.length) return null;
    return expenses.reduce(
      (best, e) => (Number(e.amount || 0) > Number(best.amount || 0) ? e : best),
      expenses[0]
    );
  }, [expenses]);

  // NOT LOGGED IN
  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="card">
          <h1 className="text-2xl font-bold text-indigo-800 dark:text-indigo-200">
            Expense Tracker
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-300">
            Prijavi se da vidiš svoje troškove i dashboard.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn-primary" to="/login">
              Prijava
            </Link>
            <Link className="btn" to="/register">
              Registracija
            </Link>
          </div>

          <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-900 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
            Savet: posle prijave možeš da dodaješ troškove, vidiš statistiku i poslednje unose.
          </div>
        </div>
      </div>
    );
  }

  const usagePct = budget ? Math.min(100, (monthTotal / budget) * 100) : 0;

  // LOGGED IN
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {user.email} <span className="text-gray-400">({user.role})</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link className="btn-primary" to="/expenses">
            Dodaj / upravljaj troškovima
          </Link>
          {user.role === "admin" && (
            <Link className="btn" to="/admin">
              Admin panel
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
<div className="grid gap-4 sm:grid-cols-4">
  <div className="card">
    <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
      Ukupno troškova
    </div>
    <div className="mt-2 text-2xl font-bold">
      {loading ? "…" : count}
    </div>
  </div>

  <div className="card">
    <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
      Zbir
    </div>
    <div className="mt-2 text-2xl font-bold">
      {loading ? "…" : formatRSD(totalAmount)}
    </div>
  </div>

  <div className="card">
    <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
      Top kategorija
    </div>
    <div className="mt-3">
      <span className="badge badge-blue">
        {loading ? "…" : topCategory}
      </span>
    </div>
  </div>

  {/* ✅ NOVA FUNKCIONALNOST – eksterni API */}
  <div className="card">
    <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
      Ukupno u EUR
    </div>
    <div className="mt-2 text-2xl font-bold">
      {eurRate ? `€ ${(totalAmount * eurRate).toFixed(2)}` : "—"}
    </div>
  </div>
</div>
      

      {/* Budget + Insights */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Mesečni budžet
              </div>
              <div className="mt-2 text-2xl font-bold">
                {budget ? formatRSD(budget) : "Nije postavljen"}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-gray-500 dark:text-gray-400">Ovaj mesec</div>
              <div className="font-semibold">{loading ? "…" : formatRSD(monthTotal)}</div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>Iskorišćenost</span>
              <span className="font-semibold">
                {budget ? `${Math.min(100, Math.round((monthTotal / budget) * 100))}%` : "—"}
              </span>
            </div>

            <div className="progress mt-2">
              <div style={{ width: budget ? `${usagePct}%` : "0%" }} />
            </div>

            {budget > 0 && monthTotal > budget && (
              <div className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">
                ⚠️ Prekoračen budžet
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input
                className="input max-w-[220px]"
                type="number"
                placeholder="Budžet (RSD)"
                value={budget || ""}
                onChange={(e) => {
                  const v = Number(e.target.value || 0);
                  setBudget(v);
                  localStorage.setItem("budgetRSD", String(v));
                }}
              />
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setBudget(0);
                  localStorage.setItem("budgetRSD", "0");
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Insights
          </div>
          <div className="mt-3 grid gap-2 text-sm text-gray-700 dark:text-gray-200">
            <div>
              🧠 Prosek po trošku:{" "}
              <span className="font-semibold">{loading ? "…" : formatRSD(avg)}</span>
            </div>
            <div>
              🏆 Top kategorija:{" "}
              <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                {loading ? "…" : topCategory}
              </span>
            </div>
            <div>
              💸 Najveći trošak:{" "}
              <span className="font-semibold">
                {maxExpense ? `${maxExpense.title} (${formatRSD(maxExpense.amount)})` : "—"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent */}
      <div className="mt-8 card">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Poslednji troškovi</h2>
          <Link className="btn-primary" to="/expenses">
            Pogledaj sve
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">Učitavanje…</div>
        ) : recent.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
            Nema unetih troškova. Klikni{" "}
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
              “Dodaj / upravljaj troškovima”
            </span>
            .
          </div>
        ) : (
          <ul className="mt-4 grid gap-3">
            {recent.map((e) => {
              const cat = catLabel(e.category);
              return (
                <li
                  key={e.id}
                  className="flex items-center gap-3 rounded-2xl border border-gray-200/70 bg-white p-4
                             transition hover:bg-indigo-50/40 hover:border-indigo-200
                             dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800/60 dark:hover:border-gray-700"
                >
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 dark:text-gray-100">{e.title}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {catIcon(cat)} {cat} •{" "}
                      {e.date ? new Date(e.date).toLocaleDateString("sr-RS") : "—"}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {formatRSD(e.amount)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
} 

