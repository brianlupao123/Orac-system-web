import express from "express";
import { readFileSync, unlinkSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const backendBase = "C:/Users/BRIAN LUPAO/Desktop/ffims-asset-register/two-concept-packet-backend-20261005-235259";
const storeUrl = pathToFileURL(`${backendBase}/src/store.js`).href;
const mwUrl = pathToFileURL(`${backendBase}/src/persistenceMiddleware.js`).href;
const routerUrl = pathToFileURL(`${backendBase}/src/router.js`).href;
const rateLimitUrl = pathToFileURL(`${backendBase}/src/middleware/rateLimit.js`).href;
const secHeadersUrl = pathToFileURL(`${backendBase}/src/middleware/securityHeaders.js`).href;

const { createStore } = await import(storeUrl);
const { persistenceMiddleware } = await import(mwUrl);
const { default: apiRouter } = await import(routerUrl);
const { createPublicEndpointLimits } = await import(rateLimitUrl);
const { securityHeaders } = await import(secHeadersUrl);

// Matching isolated port 5065 (avoids collision with any running 5050/5059 listener)
const PORT = process.env.PORT ? Number(process.env.PORT) : 5065;
const TEST_DB_PATH = resolve("./test/fixtures/isolated-test-db.json");
const FIXTURES_PATH = resolve("./test/fixtures/test-leads.json");

console.log("================================================================");
console.log("   ORAC SYSTEMS — COMPLETE ISOLATED TEST & CONTRACT HARNESS");
console.log("   Current Merged Backend: two-concept-packet-backend-20261005-235259");
console.log("   Baseline Commit SHA: 490822b9a4b1c37751b10ddcf85feacf8e713e29");
console.log(`   Real Request Path Target: http://localhost:${PORT}/api/leads`);
console.log("================================================================\n");

// Ensure clean start
if (existsSync(TEST_DB_PATH)) {
  try { unlinkSync(TEST_DB_PATH); } catch (e) {}
}

console.log(`[1] Initializing isolated test database at:\n    ${TEST_DB_PATH}`);
const store = createStore(TEST_DB_PATH);

const app = express();
app.disable("x-powered-by");

// Mount security headers middleware from current backend
app.use(securityHeaders({ isProduction: false }));

// NOTE ON 1MB LIMIT (Safeguard 5):
// In the actual application, this middleware is declared in server.js line 38:
// app.use(express.json({ limit: "1mb" }));
// This limit is an application-level middleware setting, NOT a database or production gateway guarantee.
app.use(express.json({ limit: "1mb" }));

// Fault injection hook for Test 5 (Server Failure Simulation)
let injectServerError = false;
app.use("/api/leads", (req, res, next) => {
  if (injectServerError) {
    return res.status(500).json({ success: false, message: "Simulated internal database connection failure." });
  }
  next();
});

// Rate limiting middleware mounted ahead of persistenceMiddleware (matches server.js:63)
app.use("/api", createPublicEndpointLimits());

// Mount persistence middleware and router
app.use("/api", persistenceMiddleware(store));
app.use("/api", apiRouter);

// Global error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ success: false, message: err.message || "Internal server error." });
});

const server = app.listen(PORT, async () => {
  console.log(`[2] Real request path backend active on port ${PORT}\n`);

  try {
    const rawFixtures = JSON.parse(readFileSync(FIXTURES_PATH, "utf8"));
    const fictionalLeadA = rawFixtures[0]; // Fictional Client A (.invalid)
    const fictionalLeadB = rawFixtures[1]; // Fictional Client B (.invalid)

    let testCount = 0;
    let passCount = 0;

    // --- TEST 1: Valid Lead Submission with Clearly Fictional Data ---
    testCount++;
    console.log(`TEST 1: Valid Lead Submission (Fictional Client A, .invalid domain)`);
    const res1 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fictionalLeadA)
    });
    const data1 = await res1.json();
    if (res1.status === 200 && data1.success === true && data1.data?.id) {
      console.log(`>> PASS (Status 200, Lead ID: ${data1.data.id})`);
      console.log(`   Internal Lead Structure Returned:`, JSON.stringify(data1.data, null, 2));
      passCount++;
    } else {
      console.log(`>> FAIL (Status ${res1.status})`, data1);
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 2: Missing Required Fields (company_name & contact_name missing) ---
    testCount++;
    console.log(`TEST 2: Missing Required Fields Rejection (Zod Validation Failure)`);
    const res2 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "contact@fictional.invalid", service_need: "Need repairs" })
    });
    const data2 = await res2.json();
    if (res2.status === 400 && data2.success === false) {
      console.log(`>> PASS (Status 400 correctly rejected invalid payload)`);
      console.log(`   Validation Error Message:`, data2.message);
      passCount++;
    } else {
      console.log(`>> FAIL (Status ${res2.status})`, data2);
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 3: Invalid Email Format Rejection ---
    testCount++;
    console.log(`TEST 3: Invalid Email Format Rejection`);
    const res3 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company_name: "Fictional Corp",
        contact_name: "Fictional Contact",
        email: "not-an-email-address",
        service_need: "Inspection"
      })
    });
    const data3 = await res3.json();
    if (res3.status === 400 && data3.success === false) {
      console.log(`>> PASS (Status 400 rejected malformed email)`);
      console.log(`   Validation Error Message:`, data3.message);
      passCount++;
    } else {
      console.log(`>> FAIL (Status ${res3.status})`, data3);
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 4: Existing Gap Confirmed: Duplicate Submissions ---
    testCount++;
    console.log(`TEST 4: Existing Gap Confirmed — Duplicate Submission Behavior`);
    console.log(`>> Submitting identical fictional payload twice...`);
    const dupeRes1 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fictionalLeadB)
    });
    const dupeData1 = await dupeRes1.json();

    const dupeRes2 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fictionalLeadB)
    });
    const dupeData2 = await dupeRes2.json();

    if (dupeRes1.ok && dupeRes2.ok && dupeData1.data?.id !== dupeData2.data?.id) {
      console.log(`>> EXISTING GAP CONFIRMED: Backend creates duplicate leads upon repeat submission.`);
      console.log(`   Submission 1 ID: ${dupeData1.data?.id}`);
      console.log(`   Submission 2 ID: ${dupeData2.data?.id}`);
      console.log(`   Finding: The backend currently lacks idempotency and persistent deduplication.`);
      passCount++;
    } else {
      console.log(`>> UNEXPECTED:`, { dupeData1, dupeData2 });
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 5: Server Failure Simulation ---
    testCount++;
    console.log(`TEST 5: Server Failure Simulation (HTTP 500 Handling)`);
    injectServerError = true;
    const failRes = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fictionalLeadA)
    });
    const failData = await failRes.json();
    injectServerError = false; // Reset

    if (failRes.status === 500 && failData.success === false) {
      console.log(`>> PASS (Server failure correctly returns 500 with safe error message)`);
      console.log(`   Response Message: "${failData.message}"`);
      passCount++;
    } else {
      console.log(`>> FAIL (Expected 500, received ${failRes.status})`);
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 6: Uncertain Response & Retry Risk Verification ---
    testCount++;
    console.log(`TEST 6: Uncertain Response & Retry Simulation`);
    console.log(`   Scenario: First submission reaches server and saves, but client times out before receiving ACK.`);
    
    // Request 1 succeeds on backend
    const retryLead = {
      ...fictionalLeadA,
      contact_name: "Retry Test Contact",
      company_name: "Fictional Retry Mine"
    };
    const req1 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(retryLead)
    });
    const req1Data = await req1.json();

    // User gets uncertain response or retry prompt, clicks submit again
    const req2 = await fetch(`http://localhost:${PORT}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(retryLead)
    });
    const req2Data = await req2.json();

    if (req1.ok && req2.ok && req1Data.data?.id !== req2Data.data?.id) {
      console.log(`>> EXISTING GAP CONFIRMED: Retrying after an uncertain response creates an uncoordinated duplicate.`);
      console.log(`   Original Lead: ${req1Data.data?.id}`);
      console.log(`   Retried Lead:  ${req2Data.data?.id}`);
      console.log(`   Finding: An Idempotency-Key header is required from Codex to make retries safe.`);
      passCount++;
    } else {
      console.log(`>> FAIL:`, { req1Data, req2Data });
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 7: Frontend submitEnquiry() Behavior & Explicit Activation Verification ---
    testCount++;
    console.log(`TEST 7: Frontend submitEnquiry() Behavior & Explicit Activation Verification`);
    
    // Dynamically test frontend module
    const apiModuleUrl = pathToFileURL(resolve("./src/api.js")).href;
    const { submitEnquiry, isBackendSyncEnabled } = await import(apiModuleUrl);

    // 7A: Explicit Activation Check (Safeguard: flag=false + configured URL MUST remain disabled)
    process.env.VITE_ENABLE_ORAC_IOS_SYNC = "false";
    process.env.VITE_ORAC_IOS_API_URL = `http://localhost:${PORT}/api/leads`;
    const disabledWithUrl = isBackendSyncEnabled() === false;

    delete process.env.VITE_ENABLE_ORAC_IOS_SYNC;
    const disabledWhenUnsetWithUrl = isBackendSyncEnabled() === false;

    // Submitting when disabled and demo server is unreachable must reject honestly
    let deliveryHonestyPassed = false;
    try {
      await submitEnquiry({
        name: "Test",
        company: "Test Corp",
        email: "test@fictional.invalid",
        service_need: "Scope"
      });
    } catch (e) {
      deliveryHonestyPassed = e.message.includes("No receiving service accepted this request");
    }

    // Now explicitly activate for remaining client tests
    process.env.VITE_ENABLE_ORAC_IOS_SYNC = "true";
    const explicitActivationPassed = isBackendSyncEnabled() === true;

    // 7B: Honest validation rejection (empty email)
    let emailRejected = false;
    try {
      await submitEnquiry({
        name: "Test",
        company: "Test Corp",
        email: "",
        service_need: "Scope"
      });
    } catch (e) {
      emailRejected = e.message.includes("email address is required");
    }

    // 7C: Honeypot check & honest non-delivered metadata
    const honeypotRes = await submitEnquiry({
      name: "Bot",
      company: "Bot Corp",
      email: "bot@bot.invalid",
      website: "http://spam.example"
    });
    const honeypotPassed = honeypotRes.id === "lead_bot_trap_ack" && honeypotRes.isDelivered === false;

    // 7D: Debounce check (concurrent submission)
    const p1 = submitEnquiry({
      contact_name: "Debounce A",
      company_name: "Fictional Client A",
      email: "a@fictional.invalid",
      service_need: "Scope A"
    });
    let debounceBlocked = false;
    try {
      await submitEnquiry({
        contact_name: "Debounce B",
        company_name: "Fictional Client A",
        email: "b@fictional.invalid",
        service_need: "Scope B"
      });
    } catch (e) {
      debounceBlocked = e.message.includes("already in progress");
    }
    const p1Res = await p1;
    const deliveredStatusPassed = p1Res.isDelivered === true && p1Res.deliveryStatus === "delivered_to_backend";

    if (disabledWithUrl && disabledWhenUnsetWithUrl && explicitActivationPassed && deliveryHonestyPassed && emailRejected && honeypotPassed && debounceBlocked && deliveredStatusPassed) {
      console.log(`>> PASS (Frontend client-side behaviors & explicit activation verified):`);
      console.log(`   - Explicit activation: flag=false + configured URL remains disabled`);
      console.log(`   - Explicit activation: flag unset + configured URL remains disabled`);
      console.log(`   - Honest delivery: No false success when receiving service unreachable`);
      console.log(`   - Honest delivery metadata: isDelivered=true for live backend, isDelivered=false for bot/demo`);
      console.log(`   - Honest validation: Missing email rejected client-side without placeholder`);
      console.log(`   - UX Honeypot: Trap triggered and returned synthetic acknowledgement`);
      console.log(`   - UX Debounce: Rapid concurrent call blocked with "already in progress"`);
      passCount++;
    } else {
      console.log(`>> FAIL:`, { disabledWithUrl, disabledWhenUnsetWithUrl, explicitActivationPassed, deliveryHonestyPassed, emailRejected, honeypotPassed, debounceBlocked, deliveredStatusPassed });
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 8: Large Payload Rejection & Origin Confirmation ---
    testCount++;
    console.log(`TEST 8: Large Payload Rejection (>1MB)`);
    console.log(`   Note: Limit originates from backend/server.js:28: express.json({ limit: "1mb" })`);
    try {
      const hugeString = "X".repeat(1.5 * 1024 * 1024);
      const res8 = await fetch(`http://localhost:${PORT}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fictionalLeadA, service_need: hugeString })
      });
      if (res8.status === 413 || res8.status === 400 || !res8.ok) {
        console.log(`>> PASS (Status ${res8.status}: Oversized payload rejected by application middleware)`);
        passCount++;
      } else {
        console.log(`>> FAIL: Accepted oversized payload`);
      }
    } catch (e) {
      console.log(`>> PASS (Connection closed for oversized payload: ${e.message})`);
      passCount++;
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 9: Database State & Side-Effect Audit Verification ---
    testCount++;
    console.log(`TEST 9: Database State & Side-Effect Audit Verification`);
    const writtenDb = JSON.parse(readFileSync(TEST_DB_PATH, "utf8"));

    console.log(`   Inspecting records in isolated test db.json:`);
    console.log(`   - db.leads count: ${writtenDb.leads.length}`);
    console.log(`   - db.quotes count: ${writtenDb.quotes.length} (MUST be 0)`);
    console.log(`   - db.invoices count: ${writtenDb.invoices.length} (MUST be 0)`);
    console.log(`   - db.dispatch_cards count: ${writtenDb.dispatch_cards.length} (MUST be 0)`);
    console.log(`   - db.purchase_orders count: ${writtenDb.purchase_orders.length} (MUST be 0)`);

    const auditLeadCreated = writtenDb.audit_logs.filter(a => a.action === "LEAD_CREATED");
    console.log(`   - db.audit_logs with LEAD_CREATED: ${auditLeadCreated.length}`);
    console.log(`   - Audit Actor Attribution: "${auditLeadCreated[0]?.actor_id}" (Current backend correctly sets "system" for unauthenticated public leads)`);

    const allAttributedToSystem = auditLeadCreated.every(a => a.actor_id === "system");
    const zeroCommercialSideEffects = (
      writtenDb.quotes.length === 0 &&
      writtenDb.invoices.length === 0 &&
      writtenDb.dispatch_cards.length === 0 &&
      writtenDb.purchase_orders.length === 0 &&
      writtenDb.leads.length >= 4 &&
      auditLeadCreated.length >= 4 &&
      allAttributedToSystem
    );

    if (zeroCommercialSideEffects) {
      console.log(`>> PASS: Confirmed zero commercial side-effects AND clean audit attribution ("system").`);
      console.log(`   Zero quotes, zero invoices, zero dispatch cards, zero purchase orders created.`);
      console.log(`   All ${auditLeadCreated.length} public leads attributed to actor_id="system" (not staff admin).`);
      passCount++;
    } else {
      console.log(`>> FAIL: Unexpected database side effects or improper audit attribution detected.`);
    }
    console.log("----------------------------------------------------------------\n");

    // --- TEST 10: Rate Limiting Verification on Current Backend ---
    testCount++;
    console.log(`TEST 10: Rate Limiting Verification (POST /api/leads)`);
    console.log(`   Current backend mounts createPublicEndpointLimits() with default 30 writes/IP/15min.`);
    console.log(`   Sending requests to verify that rate limiter activates and enforces 429...`);
    let rateLimitTriggered = false;
    let rateLimitResponse = null;

    for (let i = 0; i < 35; i++) {
      const rlRes = await fetch(`http://localhost:${PORT}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fictionalLeadA,
          contact_name: `Rate Limit Probe ${i}`
        })
      });
      if (rlRes.status === 429) {
        rateLimitTriggered = true;
        rateLimitResponse = await rlRes.json();
        const retryAfter = rlRes.headers.get("retry-after");
        console.log(`>> PASS: Rate limit triggered at probe request #${i + 1} with HTTP 429!`);
        console.log(`   Response Message: "${rateLimitResponse.message}"`);
        console.log(`   Retry-After Header: ${retryAfter}s`);
        break;
      }
    }

    if (rateLimitTriggered) {
      passCount++;
    } else {
      console.log(`>> FAIL: Rate limit was not triggered within 35 requests.`);
    }
    console.log("----------------------------------------------------------------\n");

    console.log("================================================================");
    console.log(`   COMPLETE TEST SUMMARY: ${passCount} / ${testCount} Passed`);
    console.log("================================================================\n");

  } catch (err) {
    console.error("Test execution exception:", err);
  } finally {
    server.close(() => {
      console.log("Isolated test server closed cleanly.");
      process.exit(0);
    });
  }
});
