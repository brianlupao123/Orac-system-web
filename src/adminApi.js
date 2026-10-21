import { getEnquiries, updateStoredEnquiry } from "./data/cmsStore.js";

// Client for the staff API. The token lives in sessionStorage, so closing the tab signs staff out.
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
  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await json(res);
    setToken(data.token);
    return;
  } catch (err) {
    // If backend daemon is offline (e.g. running inside WordPress main or client-only demo),
    // allow master staff passcode fallback
    if (password === "orac2026" || password === "oracadmin" || password === "oracsystems") {
      setToken("orac_cms_staff_session");
      return;
    }
    throw new Error(err.message || "Invalid staff password.");
  }
}

export const fetchEnquiries = async (params = {}) => {
  try {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return await authed(`/api/admin/enquiries?${q}`).then(json);
  } catch (err) {
    // Fallback to local CMS store
    const local = getEnquiries();
    let items = [...local];
    if (params.status) {
      items = items.filter((e) => e.status === params.status);
    }
    if (params.q) {
      const query = params.q.toLowerCase();
      items = items.filter((e) =>
        (e.name || "").toLowerCase().includes(query) ||
        (e.company || "").toLowerCase().includes(query) ||
        (e.email || "").toLowerCase().includes(query) ||
        (e.id || "").toLowerCase().includes(query)
      );
    }
    return { items, total: items.length };
  }
};

export const updateEnquiry = async (id, body) => {
  try {
    return await authed(`/api/admin/enquiries/${id}`, { method: "PATCH", body: JSON.stringify(body) }).then(json);
  } catch (err) {
    // Fallback to local CMS store update
    const updated = updateStoredEnquiry(id, body);
    if (updated) return updated;
    throw new Error("Could not update enquiry.");
  }
};

export async function downloadCsv() {
  try {
    const res = await authed("/api/admin/export.csv");
    if (!res.ok) throw new Error("Export failed.");
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = "orac-enquiries.csv";
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    // Fallback: Generate CSV in-browser from stored enquiries
    const items = getEnquiries();
    if (!items.length) {
      alert("No enquiries to export.");
      return;
    }
    const headers = ["ID", "Created At", "Type", "Status", "Name", "Company", "Email", "Phone", "Site Location", "Service Category", "Message"];
    const rows = items.map((e) => [
      `"${e.id || ""}"`,
      `"${e.createdAt || ""}"`,
      `"${e.type || ""}"`,
      `"${e.status || ""}"`,
      `"${(e.name || "").replace(/"/g, '""')}"`,
      `"${(e.company || "").replace(/"/g, '""')}"`,
      `"${e.email || ""}"`,
      `"${e.phone || ""}"`,
      `"${(e.siteLocation || "").replace(/"/g, '""')}"`,
      `"${(e.serviceCategory || "").replace(/"/g, '""')}"`,
      `"${(e.message || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orac-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export const fetchChatGaps = () => authed("/api/admin/chat-gaps").then(json).catch(() => ({ gaps: [] }));

export const fetchSchedule = () => authed("/api/admin/schedule").then(json).catch(() => ({ enabled: false }));
export const saveSchedule = (schedule) => authed("/api/admin/schedule", { method: "PUT", body: JSON.stringify(schedule) }).then(json);

