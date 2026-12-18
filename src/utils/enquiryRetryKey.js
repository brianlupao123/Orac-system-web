// One Idempotency-Key per enquiry, kept while the visitor retries the SAME details.
//
// Why: if ORAC saved an enquiry but the reply never reached the browser (timeout, dropped mobile connection), the
// visitor presses Submit again. Re-sending the same key makes ORAC return the ORIGINAL enquiry instead of saving a
// second one (orac-backend/src/idempotency.js keeps each key for 24 hours). Changing any detail is a different
// enquiry and gets a new key. The Survey page uses the same rule inline.
//
// Reload safety: the key is also kept in sessionStorage (this tab only), so a reload or a crashed mobile tab after a
// lost reply still retries with the SAME key. Only a hash of the details is stored, never the details themselves, and
// a record is dropped after a confirmed receipt (api.js calls forgetRetryKey), after a key conflict, or after
// RETRY_KEY_TTL_MS (shorter than ORAC's 24 hours). If storage is unavailable (private mode, blocked) the key simply
// lives in page memory as before.
export const RETRY_KEY_TTL_MS = 20 * 60 * 60 * 1000;
const STORE_PREFIX = "orac.enquiry.retry.v1.";
const MAX_RECORDS = 5;
const KEY_SHAPE = /^[A-Za-z0-9._-]{8,128}$/;

function defaultStorage() {
  try { return globalThis.sessionStorage ?? null; } catch { return null; }
}

// Small synchronous 53-bit hash (cyrb53), run twice with different seeds. Not security: it only avoids keeping the
// visitor's details in storage. A collision would at worst reuse a key for other details, which ORAC answers with a
// 409 that api.js turns into a fresh key.
function hash53(text, seed) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
}
const slotFor = (fingerprint) => STORE_PREFIX + hash53(fingerprint, 0) + hash53(fingerprint, 7);

function parseRecord(raw, now) {
  try {
    const record = JSON.parse(raw);
    if (record?.v !== 1 || typeof record.key !== "string" || !KEY_SHAPE.test(record.key)) return null;
    if (!Number.isFinite(record.at) || record.at > now + 60000 || now - record.at >= RETRY_KEY_TTL_MS) return null;
    return record;
  } catch { return null; }
}

function ownSlots(storage) {
  const names = [];
  for (let i = 0; i < storage.length; i += 1) {
    const name = storage.key(i);
    if (typeof name === "string" && name.startsWith(STORE_PREFIX)) names.push(name);
  }
  return names;
}

function remember(storage, fingerprint, key, now) {
  if (!storage || !key) return;
  try {
    const live = [];
    for (const name of ownSlots(storage)) {
      const record = parseRecord(storage.getItem(name), now);
      if (record) live.push({ name, at: record.at }); else storage.removeItem(name);
    }
    const slot = slotFor(fingerprint);
    const others = live.filter((item) => item.name !== slot).sort((a, b) => a.at - b.at);
    for (const old of others.slice(0, Math.max(0, others.length - (MAX_RECORDS - 1)))) storage.removeItem(old.name);
    storage.setItem(slot, JSON.stringify({ v: 1, key, at: now }));
  } catch { /* storage full or blocked: the in-memory key still works */ }
}

function restore(storage, fingerprint, now) {
  if (!storage) return null;
  try {
    const slot = slotFor(fingerprint);
    const raw = storage.getItem(slot);
    if (raw == null) return null;
    const record = parseRecord(raw, now);
    if (!record) { storage.removeItem(slot); return null; }
    return { fingerprint, key: record.key };
  } catch { return null; }
}

// Drop the stored key once ORAC has answered for it (receipt, replay or key conflict). Safe to call with any value.
export function forgetRetryKey(key, { storage = defaultStorage() } = {}) {
  if (!storage || !key) return;
  try {
    for (const name of ownSlots(storage)) {
      let record = null;
      try { record = JSON.parse(storage.getItem(name)); } catch { /* unreadable record: remove it */ }
      if (!record || record.key === key) storage.removeItem(name);
    }
  } catch { /* nothing to clean */ }
}

export function nextRetryKey(current, payload, makeKey = () => globalThis.crypto?.randomUUID?.(), { storage = defaultStorage(), now = Date.now } = {}) {
  const fingerprint = JSON.stringify(payload);
  if (current && current.fingerprint === fingerprint && current.key) return current;
  const at = now();
  const restored = restore(storage, fingerprint, at);
  if (restored) return restored;
  const next = { fingerprint, key: makeKey() };
  remember(storage, fingerprint, next.key, at);
  return next;
}
