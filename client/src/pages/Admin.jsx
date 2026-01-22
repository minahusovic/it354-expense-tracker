import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { getExpenses, getLogs, deleteExpense, updateExpense, addLog } from "../api/api";

function actionBadge(action) {
  if (action === "CREATE_EXPENSE") return "badge badge-green";
  if (action === "UPDATE_EXPENSE") return "badge badge-blue";
  if (action === "DELETE_EXPENSE") return "badge badge-red";
  return "badge";
}

export default function Admin() {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [logs, setLogs] = useState([]);

  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", amount: "", category: "" });
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    const allExpenses = await getExpenses({ role: "admin" });
    const activityLogs = await getLogs();

    // ✅ normalizuj id
    const normalizedExpenses = Array.isArray(allExpenses)
      ? allExpenses.map((e) => ({ ...e, id: Number(e.id) }))
      : [];

    setExpenses(normalizedExpenses);
    setLogs(Array.isArray(activityLogs) ? activityLogs : []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const totalAmount = useMemo(() => {
    return expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }, [expenses]);

  const usersCount = useMemo(() => {
    const set = new Set(expenses.map((e) => e.userId).filter(Boolean));
    return set.size;
  }, [expenses]);

  function startEdit(e) {
    setEditId(Number(e.id));
    setEditForm({
      title: e.title || "",
      amount: String(e.amount ?? ""),
      category: e.category || "",
    });
  }

  function cancelEdit() {
    setEditId(null);
    setEditForm({ title: "", amount: "", category: "" });
  }

  async function saveEdit(id) {
    const nid = Number(id);
    setSaving(true);
    try {
      const payload = {
        title: editForm.title,
        amount: Number(editForm.amount || 0),
        category: editForm.category,
      };

      await updateExpense(nid, payload);

      await addLog({
        actorEmail: user?.email || "admin",
        action: "UPDATE_EXPENSE",
        entity: "expense",
        entityId: nid,
        createdAt: new Date().toISOString(),
      });

      setExpenses((prev) => prev.map((x) => (Number(x.id) === nid ? { ...x, ...payload } : x)));
      setEditId(null);
      setEditForm({ title: "", amount: "", category: "" });

      const activityLogs = await getLogs();
      setLogs(Array.isArray(activityLogs) ? activityLogs : []);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id) {
    const nid = Number(id);

    await deleteExpense(nid);

    await addLog({
      actorEmail: user?.email || "admin",
      action: "DELETE_EXPENSE",
      entity: "expense",
      entityId: nid,
      createdAt: new Date().toISOString(),
    });

    setExpenses((prev) => prev.filter((x) => Number(x.id) !== nid));

    const activityLogs = await getLogs();
    setLogs(Array.isArray(activityLogs) ? activityLogs : []);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Admin panel</h1>
        <p className="hint">Pregled svih troškova i aktivnosti korisnika + admin CRUD.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <div className="card">
          <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Ukupno troškova
          </div>
          <div className="mt-1 text-2xl font-bold">{expenses.length}</div>
        </div>
        <div className="card">
          <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Korisnika sa unosima
          </div>
          <div className="mt-1 text-2xl font-bold">{usersCount}</div>
        </div>
        <div className="card">
          <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Zbir iznosa
          </div>
          <div className="mt-1 text-2xl font-bold">{totalAmount} RSD</div>
        </div>
      </div>

      {/* Expenses table */}
      <div className="mb-8">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="text-lg font-semibold">Svi troškovi</h2>
          <span className="hint">Admin vidi sve unose i može da ih menja/briše.</span>
        </div>

        {expenses.length === 0 ? (
          <div className="card text-center text-sm text-gray-600 dark:text-gray-300">Nema troškova.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="th">Naziv</th>
                  <th className="th">Iznos</th>
                  <th className="th">Kategorija</th>
                  <th className="th">Korisnik</th>
                  <th className="th">Akcije</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => {
                  const isEditing = Number(editId) === Number(e.id);

                  return (
                    // ✅ tr-hover ima dark hover; nema više belog “flash-a”
                    <tr key={e.id} className="tr-hover">
                      <td className="td font-medium">
                        {isEditing ? (
                          <input
                            className="input"
                            value={editForm.title}
                            onChange={(ev) => setEditForm((p) => ({ ...p, title: ev.target.value }))}
                            placeholder="Naziv"
                          />
                        ) : (
                          e.title
                        )}
                      </td>

                      <td className="td">
                        {isEditing ? (
                          <input
                            className="input"
                            type="number"
                            value={editForm.amount}
                            onChange={(ev) => setEditForm((p) => ({ ...p, amount: ev.target.value }))}
                            placeholder="Iznos"
                          />
                        ) : (
                          `${e.amount} RSD`
                        )}
                      </td>

                      <td className="td">
                        {isEditing ? (
                          <select
                            className="input"
                            value={editForm.category}
                            onChange={(ev) => setEditForm((p) => ({ ...p, category: ev.target.value }))}
                          >
                            <option value="">Izaberi</option>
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
                        ) : (
                          e.category
                        )}
                      </td>

                      <td className="td text-gray-600 dark:text-gray-300">{e.userId}</td>

                      <td className="td">
                        {isEditing ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              className="btn-primary"
                              type="button"
                              disabled={saving}
                              onClick={() => saveEdit(e.id)}
                            >
                              {saving ? "Čuvam..." : "Sačuvaj"}
                            </button>
                            <button className="btn" type="button" onClick={cancelEdit}>
                              Otkaži
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            <button className="btn" type="button" onClick={() => startEdit(e)}>
                              Izmeni
                            </button>
                            <button className="btn-danger" type="button" onClick={() => onDelete(e.id)}>
                              Obriši
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Logs table */}
      <div>
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="text-lg font-semibold">Aktivnosti</h2>
          <span className="hint">Audit trail (CREATE/UPDATE/DELETE)</span>
        </div>

        {logs.length === 0 ? (
          <div className="card text-center text-sm text-gray-600 dark:text-gray-300">Nema aktivnosti.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="th">Korisnik</th>
                  <th className="th">Akcija</th>
                  <th className="th">Entitet</th>
                  <th className="th">ID</th>
                  <th className="th">Vreme</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="tr-hover">
                    <td className="td text-gray-600 dark:text-gray-300">{l.actorEmail}</td>
                    <td className="td">
                      <span className={actionBadge(l.action)}>{l.action}</span>
                    </td>
                    <td className="td">{l.entity}</td>
                    <td className="td">{l.entityId}</td>
                    <td className="td text-gray-600 dark:text-gray-300">
                      {l.createdAt ? new Date(l.createdAt).toLocaleString() : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}


