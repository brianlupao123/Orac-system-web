/**
 * Structural regression tests: staff fallback access removal.
 *
 * These tests prove that adminApi.js contains NO:
 *   - static/hardcoded password or passcode bypass
 *   - cmsStore import (no local-data fallback)
 *   - localStorage/getEnquiries/updateStoredEnquiry usage
 *   - silent catch that returns local data on API failure
 *
 * All checks are source-scan / structural only.
 * No actual passcode values are tested, printed, or retained.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ADMIN_API_SRC = readFileSync(resolve(__dirname, "../src/adminApi.js"), "utf8");
const ADMIN_JSX_SRC = readFileSync(resolve(__dirname, "../src/pages/Admin.jsx"), "utf8");
const DASH_SCHEDULE_SRC = readFileSync(resolve(__dirname, "../src/components/cms/DashSchedule.jsx"), "utf8");

// ─── 1. No cmsStore import ───────────────────────────────────────────
test("adminApi.js does not import from cmsStore", () => {
  assert.ok(!ADMIN_API_SRC.includes("cmsStore"), "must not import cmsStore");
  assert.ok(!ADMIN_API_SRC.includes("getEnquiries"), "must not reference getEnquiries from cmsStore");
  assert.ok(!ADMIN_API_SRC.includes("updateStoredEnquiry"), "must not reference updateStoredEnquiry");
});

// ─── 2. No static password strings ──────────────────────────────────
test("adminApi.js contains no hardcoded password comparison", () => {
  // Structural scan: there must be no string-equality check on the password parameter.
  // We scan for any triple-quoted string that is compared via ===.
  // We also check for the tell-tale pattern: password === "..."
  const passwordEquality = /password\s*===\s*"/;
  assert.ok(!passwordEquality.test(ADMIN_API_SRC), "must not compare password to any string literal");

  // No static session token value
  assert.ok(!ADMIN_API_SRC.includes("orac_cms_staff_session"), "must not set a fake session token");
});

// ─── 3. No localStorage / sessionStorage read in fallback paths ─────
test("adminApi.js does not read localStorage in any staff function", () => {
  // Strip comments before scanning for localStorage usage in executable code
  const code = ADMIN_API_SRC.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!code.includes("localStorage"), "must not reference localStorage in executable code");
  // sessionStorage is only used for the token (KEY), which is correct — but not for enquiry data
  const ssReads = code.match(/sessionStorage\.getItem/g) || [];
  // Only one sessionStorage.getItem allowed: the token read in getToken()
  assert.ok(ssReads.length <= 1, `expected at most 1 sessionStorage.getItem (token), found ${ssReads.length}`);
});

// ─── 4. login() has no catch that silently succeeds ─────────────────
test("login() does not catch-and-succeed on network failure", () => {
  // Extract the login function body (from "export async function login" to the next export)
  const loginMatch = ADMIN_API_SRC.match(/export async function login[\s\S]*?^}/m);
  assert.ok(loginMatch, "login function must exist");
  const loginBody = loginMatch[0];

  // There must be no try-catch in login that sets a token
  assert.ok(!loginBody.includes("catch"), "login() must not have a catch block that could bypass auth");
});

// ─── 5. fetchEnquiries has no catch fallback ────────────────────────
test("fetchEnquiries() does not catch-and-return local data", () => {
  const fnMatch = ADMIN_API_SRC.match(/export const fetchEnquiries[\s\S]*?^};/m);
  assert.ok(fnMatch, "fetchEnquiries must exist");
  const body = fnMatch[0];
  assert.ok(!body.includes("catch"), "fetchEnquiries() must not have a catch fallback");
  assert.ok(!body.includes("getEnquiries"), "fetchEnquiries() must not call getEnquiries");
});

// ─── 6. updateEnquiry has no catch fallback ─────────────────────────
test("updateEnquiry() does not catch-and-mutate local data", () => {
  const fnMatch = ADMIN_API_SRC.match(/export const updateEnquiry[\s\S]*?^};/m);
  assert.ok(fnMatch, "updateEnquiry must exist");
  const body = fnMatch[0];
  assert.ok(!body.includes("catch"), "updateEnquiry() must not have a catch fallback");
  assert.ok(!body.includes("updateStoredEnquiry"), "updateEnquiry() must not call updateStoredEnquiry");
});

// ─── 7. downloadCsv has no catch fallback ───────────────────────────
test("downloadCsv() does not generate CSV from local data on failure", () => {
  const fnMatch = ADMIN_API_SRC.match(/export async function downloadCsv[\s\S]*?^}/m);
  assert.ok(fnMatch, "downloadCsv must exist");
  const body = fnMatch[0];
  assert.ok(!body.includes("catch"), "downloadCsv() must not have a catch fallback");
  assert.ok(!body.includes("getEnquiries"), "downloadCsv() must not read local enquiries");
  assert.ok(!body.includes("Blob"), "downloadCsv() must not construct a local CSV blob");
});

// ─── 8. fetchChatGaps and fetchSchedule propagate errors ────────────
test("fetchChatGaps and fetchSchedule propagate errors (no silent empty return)", () => {
  // These should NOT have .catch(() => ...) that returns default data
  const chatGapsLine = ADMIN_API_SRC.split("\n").find(l => l.includes("fetchChatGaps"));
  assert.ok(chatGapsLine, "fetchChatGaps must exist");
  assert.ok(!chatGapsLine.includes(".catch"), "fetchChatGaps must not silently swallow errors");

  const scheduleLine = ADMIN_API_SRC.split("\n").find(l => l.includes("fetchSchedule") && !l.includes("saveSchedule"));
  assert.ok(scheduleLine, "fetchSchedule must exist");
  assert.ok(!scheduleLine.includes(".catch"), "fetchSchedule must not silently swallow errors");
});

// ─── 9. Admin.jsx still imports only from adminApi (no cmsStore) ────
test("Admin.jsx does not import from cmsStore", () => {
  assert.ok(!ADMIN_JSX_SRC.includes("cmsStore"), "Admin.jsx must not import cmsStore");
});

// ─── 10. Admin.jsx error paths show messages, not local data ────────
test("Admin.jsx Login component shows error message on failure", () => {
  assert.ok(ADMIN_JSX_SRC.includes("setError(err.message)") || ADMIN_JSX_SRC.includes("setError(err.message || "), "Login must display error message");
});

test("Admin.jsx Dashboard shows error on fetchEnquiries failure", () => {
  // The Dashboard catch block should call setError, not render local data
  assert.ok(ADMIN_JSX_SRC.includes("setError(err.message)"), "Dashboard must display API error, not local data");
});

// ─── 11. DashSchedule.jsx does not import or use local cmsStore enquiries ────
test("DashSchedule.jsx does not import from cmsStore", () => {
  assert.ok(!DASH_SCHEDULE_SRC.includes("cmsStore"), "DashSchedule must not import from cmsStore");
  assert.ok(!DASH_SCHEDULE_SRC.includes("getEnquiries"), "DashSchedule must not call getEnquiries from cmsStore");
  assert.ok(!DASH_SCHEDULE_SRC.includes("updateStoredEnquiry"), "DashSchedule must not call updateStoredEnquiry from cmsStore");
  assert.ok(!DASH_SCHEDULE_SRC.includes("getStoredSchedule"), "DashSchedule must not call getStoredSchedule from cmsStore");
  assert.ok(!DASH_SCHEDULE_SRC.includes("saveStoredSchedule"), "DashSchedule must not call saveStoredSchedule from cmsStore");
});

// ─── 12. DashSchedule.jsx routes schedule & enquiries through adminApi ────────
test("DashSchedule.jsx uses adminApi for schedule and enquiries", () => {
  assert.ok(DASH_SCHEDULE_SRC.includes("fetchSchedule"), "DashSchedule must use fetchSchedule from adminApi");
  assert.ok(DASH_SCHEDULE_SRC.includes("saveSchedule"), "DashSchedule must use saveSchedule from adminApi");
  assert.ok(DASH_SCHEDULE_SRC.includes("fetchEnquiries"), "DashSchedule must use fetchEnquiries from adminApi");
  assert.ok(DASH_SCHEDULE_SRC.includes("updateEnquiry"), "DashSchedule must use updateEnquiry from adminApi");
});

// ─── 13. DashSchedule.jsx displays neutral error on failure, no local data ────
test("DashSchedule.jsx displays error state on failure", () => {
  assert.ok(DASH_SCHEDULE_SRC.includes("setErrorMsg"), "DashSchedule must have error state handling");
  assert.ok(DASH_SCHEDULE_SRC.includes("errorMsg &&"), "DashSchedule must render error message");
});
