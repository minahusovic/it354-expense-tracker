import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getExpenseById, deleteExpense, addLog } from "../api/api";

function formatRSD(value) {
  const n = Number(value || 0);
  return `${n.toLocaleString("sr-RS")} RSD`;
}

export default function ExpenseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getExpenseById(id);
    setExpense(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function onDelete() {
    await deleteExpense(id);

    await addLog({
      actorEmail: user.email,
      action: "DELETE_EXPENSE",
      entity: "expense",
      entityId: Number(id),
      createdAt: new Date().toISOString(),
    });

    navigate("/expenses");
  }

  if (loading)
    return (
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="card">
          <div className="text-sm text-gray-600 dark:text-gray-300">Učitavanje...</div>
        </div>
      </div>
    );

  if (!expense)
    return (
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="card">
          <div className="text-sm text-gray-600 dark:text-gray-300">Trošak ne postoji.</div>
          <div className="mt-4">
            <Link to="/expenses" className="btn">
              Nazad na listu
            </Link>
          </div>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Detalji troška</h1>
          <p className="hint">Pregled jednog troška + akcije.</p>
        </div>

        <Link to="/expenses" className="btn">
          Nazad
        </Link>
      </div>

      <div className="card">
        <div className="grid gap-3">
          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {expense.title}
          </div>

          <div className="text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium">Iznos:</span> {formatRSD(expense.amount)}
          </div>

          <div className="text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium">Kategorija:</span> {expense.category || "Ostalo"}
          </div>

          <div className="text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium">Datum:</span>{" "}
            {expense.date ? new Date(expense.date).toLocaleString("sr-RS") : "—"}
          </div>

          <div className="text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium">Korisnik:</span> {expense.userId}
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            <Link to="/expenses" className="btn">
              Izmeni u listi
            </Link>

            <button onClick={onDelete} className="btn-danger">
              Obriši
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

