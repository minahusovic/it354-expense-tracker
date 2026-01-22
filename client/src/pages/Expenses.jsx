import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../auth/AuthContext";
import { getExpenses, addExpense, deleteExpense, updateExpense, addLog } from "../api/api";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { expenseSchema } from "../validation/expenseSchema";
import { Link } from "react-router-dom";
import { catIcon, catLabel } from "../utils/categories";

function formatRSD(value) {
  const n = Number(value || 0);
  return `${n.toLocaleString("sr-RS")} RSD`;
}

export default function Expenses() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [editId, setEditId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // search / filter / sort
  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("date_desc");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(expenseSchema) });

  async function load() {
    const data = await getExpenses(user);
    const normalized = Array.isArray(data) ? data.map((e) => ({ ...e, id: Number(e.id) })) : [];
    setExpenses(normalized);
  }

  useEffect(() => {
    if (!user) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  function startEdit(expense) {
    setEditId(Number(expense.id));
    reset({ title: expense.title, amount: expense.amount, category: expense.category });
  }

  function cancelEdit() {
    setEditId(null);
    reset({ title: "", amount: "", category: "" });
  }

  async function onSubmit(data) {
    if (editId) {
      await updateExpense(editId, data);
      await addLog({
        actorEmail: user.email,
        action: "UPDATE_EXPENSE",
        entity: "expense",
        entityId: Number(editId),
        createdAt: new Date().toISOString(),
      });
      setEditId(null);
    } else {
      const created = await addExpense({
        ...data,
        userId: user.id,
        date: new Date().toISOString(),
      });

      await addLog({
        actorEmail: user.email,
        action: "CREATE_EXPENSE",
        entity: "expense",
        entityId: Number(created?.id),
        createdAt: new Date().toISOString(),
      });
    }

    reset({ title: "", amount: "", category: "" });
    await load();
  }

  async function onDelete(rawId) {
  const id = Number(rawId);
  if (!Number.isFinite(id) || id <= 0) return;

  const ok = window.confirm("Da li sigurno želiš da obrišeš ovaj trošak?");
  if (!ok) return;

  setBusyId(id);
  try {
    await deleteExpense(id);

    await addLog({
      actorEmail: user.email,
      action: "DELETE_EXPENSE",
      entity: "expense",
      entityId: id,
      createdAt: new Date().toISOString(),
    });

    setExpenses(prev => prev.filter(e => e.id !== id));
  } catch (e) {
    console.error(e);
    alert("Brisanje nije uspelo.");
  } finally {
    setBusyId(null);
  }
}


  const categories = useMemo(() => {
    const set = new Set(expenses.map((e) => catLabel(e.category)));
    return ["ALL", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [expenses]);

  const filtered = useMemo(() => {
    let arr = Array.isArray(expenses) ? [...expenses] : [];

    if (catFilter !== "ALL") {
      arr = arr.filter((e) => catLabel(e.category) === catFilter);
    }

    if (q.trim()) {
      const s = q.trim().toLowerCase();
      arr = arr.filter(
        (e) =>
          String(e.title || "").toLowerCase().includes(s) ||
          String(e.category || "").toLowerCase().includes(s)
      );
    }

    arr.sort((a, b) => {
      if (sortBy === "amount_desc") return Number(b.amount || 0) - Number(a.amount || 0);
      if (sortBy === "amount_asc") return Number(a.amount || 0) - Number(b.amount || 0);
      if (sortBy === "title_asc") return String(a.title || "").localeCompare(String(b.title || ""));

      const da = a.date ? new Date(a.date).getTime() : 0;
      const db = b.date ? new Date(b.date).getTime() : 0;
      if (db !== da) return db - da;
      return Number(b.id || 0) - Number(a.id || 0);
    });

    return arr;
  }, [expenses, q, catFilter, sortBy]);

  const grouped = useMemo(() => {
    const map = {};
    for (const e of filtered) {
      const cat = catLabel(e.category);
      if (!map[cat]) map[cat] = [];
      map[cat].push(e);
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Troškovi</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Dodaj, izmeni, pretraži i sortiraj svoje troškove.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
          Ukupno:{" "}
          <span className="font-semibold text-gray-800 dark:text-gray-100">{filtered.length}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px,1fr]">
        {/* FORMA */}
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">{editId ? "Izmena troška" : "Novi trošak"}</h2>
            {editId && <span className="badge badge-blue">Editing #{editId}</span>}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3">
            <div>
              <input className="input" placeholder="Naziv (npr. Kafa)" {...register("title")} />
              {errors.title && <div className="error">{errors.title.message}</div>}
            </div>

            <div>
              <input className="input" placeholder="Iznos (npr. 250)" {...register("amount")} />
              {errors.amount && <div className="error">{errors.amount.message}</div>}
            </div>

            <div>
              <select className="input" {...register("category")}>
                <option value="">Izaberi kategoriju</option>
                <option value="Hrana">Hrana</option>
                <option value="Prevoz">Prevoz</option>
                <option value="Stan">Stan</option>
                <option value="Računi">Računi</option>
                <option value="Zdravlje">Zdravlje</option>
                <option value="Zabava">Zabava</option>
                <option value="Kupovina">Kupovina</option>
                <option value="Putovanja">Putovanja</option>
                <option value="Obrazovanje">Obrazovanje</option>
                <option value="Pokloni">Pokloni</option>
                <option value="Ostalo">Ostalo</option>
              </select>
              {errors.category && <div className="error">{errors.category.message}</div>}
            </div>

            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary">
                {editId ? "Sačuvaj izmene" : "Dodaj trošak"}
              </button>

              {editId && (
                <button type="button" onClick={cancelEdit} className="btn">
                  Otkaži
                </button>
              )}
            </div>
          </form>
        </div>

        {/* LISTA */}
        <div className="card">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="text-base font-semibold">Lista troškova</h2>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Pretraga / filter / sortiranje
            </span>
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <input
              className="input"
              placeholder="Pretraga (naziv/kategorija)…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />

            <select className="input" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "ALL" ? "Sve kategorije" : c}
                </option>
              ))}
            </select>

            <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date_desc">Najnovije</option>
              <option value="amount_desc">Iznos ↓</option>
              <option value="amount_asc">Iznos ↑</option>
              <option value="title_asc">Naziv A→Z</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
              Nema rezultata za zadati filter.
            </div>
          ) : (
            <div className="grid gap-4">
              {grouped.map(([cat, items]) => (
                <div
                  key={cat}
                  className="rounded-2xl border border-gray-200/70 bg-white overflow-hidden
                             dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {catIcon(cat)} {cat}
                    </h3>
                    <span className="text-xs text-gray-500 dark:text-gray-300">
                      {items.length} stavki
                    </span>
                  </div>

                  <ul className="grid gap-3 p-4">
                    {items.map((e) => (
                      <li
                        key={e.id}
                        className="flex flex-col gap-3 rounded-2xl border border-gray-200/70 bg-white p-4
                                   transition hover:bg-indigo-50/40 hover:border-indigo-200
                                   sm:flex-row sm:items-center
                                   dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800/60 dark:hover:border-gray-700"
                      >
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900 dark:text-gray-100">{e.title}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-300">
                            {formatRSD(e.amount)}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Link to={`/expenses/${e.id}`} className="btn">
                            Detalji
                          </Link>

                          <button type="button" onClick={() => startEdit(e)} className="btn">
                            Izmeni
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(e.id)}
                            className="btn-danger"
                            disabled={busyId === e.id}
                            title={busyId === e.id ? "Brisanje..." : "Obriši"}
                          >
                            {busyId === e.id ? "Brisanje..." : "Obriši"}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


