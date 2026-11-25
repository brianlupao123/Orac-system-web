// Client for the staff API. The token lives in sessionStorage, so closing the tab signs staff out.
// SECURITY: No local fallback, no static passcode, no localStorage staff data.
const KEY = "orac-admin-token";

export const getToken = () => {
  try {
    return sessionStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
};
export const setToken = (t) => {
  try {
    if (t) sessionStorage.setItem(KEY, t);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

async function authed(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}`, ...(opts.headers || {}) },
  });
  if (res.status === 401) {
    setToken("");
    throw Object.assign(new Error("Please sign in again."), { status: 401 });
  }
  return res;
}

async function json(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed.");
  return data;
}

export async function login(password) {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await json(res);
  setToken(data.token);
}

export const fetchEnquiries = async (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return await authed(`/api/admin/enquiries?${q}`).then(json);
};

export const updateEnquiry = async (id, body) => {
  return await authed(`/api/admin/enquiries/${id}`, { method: "PATCH", body: JSON.stringify(body) }).then(json);
};

export async function downloadCsv() {
  const res = await authed("/api/admin/export.csv");
  if (!res.ok) throw new Error("Export failed.");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = "orac-enquiries.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export const fetchChatGaps = () => authed("/api/admin/chat-gaps").then(json);

export const fetchSchedule = () => authed("/api/admin/schedule").then(json);
export const saveSchedule = (schedule) => authed("/api/admin/schedule", { method: "PUT", body: JSON.stringify(schedule) }).then(json);

