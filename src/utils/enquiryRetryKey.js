// One Idempotency-Key per enquiry, kept while the visitor retries the SAME details.
//
// Why: if ORAC saved an enquiry but the reply never reached the browser (timeout, dropped mobile connection), the
// visitor presses Submit again. Re-sending the same key makes ORAC return the ORIGINAL enquiry instead of saving a
// second one (orac-backend/src/idempotency.js keeps each key for 24 hours). Changing any detail is a different
// enquiry and gets a new key. The key lives only in page memory (a React ref): it is not stored, and a page reload
// starts a new enquiry. The Survey page uses the same rule inline.
export function nextRetryKey(current, payload, makeKey = () => globalThis.crypto?.randomUUID?.()) {
  const fingerprint = JSON.stringify(payload);
  if (current && current.fingerprint === fingerprint && current.key) return current;
  return { fingerprint, key: makeKey() };
}
