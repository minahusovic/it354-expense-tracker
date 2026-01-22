const BASE_URL = "http://localhost:3001";

async function safeJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export async function getExpenses(user) {
  const url =
    user?.role === "admin"
      ? `${BASE_URL}/expenses`
      : `${BASE_URL}/expenses?userId=${user.id}`;


  const res = await fetch(url);
  if (!res.ok) throw new Error(`getExpenses failed: ${res.status}`);
  return (await safeJson(res)) || [];
}

export async function addExpense(expense) {
  const res = await fetch(`${BASE_URL}/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });
  if (!res.ok) throw new Error(`addExpense failed: ${res.status}`);
  return await safeJson(res);
}

export async function updateExpense(id, updates) {
  const idNum = Number(id);
  if (!Number.isFinite(idNum) || idNum <= 0) {
    throw new Error(`updateExpense: nevalidan id (${id})`);
  }

  const res = await fetch(`${BASE_URL}/expenses/${idNum}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error(`updateExpense failed: ${res.status}`);
  return await safeJson(res);
}

export async function deleteExpense(id) {
  console.log("API deleteExpense CALLED with id:", id);

  const idNum = Number(id);
  if (!Number.isFinite(idNum) || idNum <= 0) {
    throw new Error(`deleteExpense: nevalidan id (${id})`);
  }

  const url = `http://localhost:3001/expenses/${idNum}`;
  console.log("API DELETE URL:", url);

  const res = await fetch(url, {
    method: "DELETE",
  });

  console.log("API DELETE response status:", res.status);

  if (!res.ok) {
    throw new Error(`deleteExpense failed: ${res.status}`);
  }

  return true;
}



export async function addLog(log) {
  const res = await fetch(`${BASE_URL}/activityLogs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(log),
  });
  if (!res.ok) throw new Error(`addLog failed: ${res.status}`);
  return await safeJson(res);
}

export async function getLogs() {
  const res = await fetch(`${BASE_URL}/activityLogs?_sort=createdAt&_order=desc`);
  if (!res.ok) throw new Error(`getLogs failed: ${res.status}`);
  return (await safeJson(res)) || [];
}

export async function findUserByEmail(email) {
  const res = await fetch(`${BASE_URL}/users?email=${encodeURIComponent(email)}`);
  if (!res.ok) throw new Error(`findUserByEmail failed: ${res.status}`);
  const data = (await safeJson(res)) || [];
  return data?.[0] || null;
}

export async function registerUser(user) {
  const res = await fetch(`${BASE_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  if (!res.ok) throw new Error(`registerUser failed: ${res.status}`);
  return await safeJson(res);
}

export async function getExpenseById(id) {
  const idNum = Number(id);
  if (!Number.isFinite(idNum) || idNum <= 0) return null;

  const res = await fetch(`${BASE_URL}/expenses/${idNum}`);
  if (!res.ok) return null;
  return await safeJson(res);
}
