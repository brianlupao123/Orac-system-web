/**
 * test-lead-integration.mjs
 * Integration test suite for Orac Systems leads API (POST /api/leads)
 *
 * Verifies:
 * 1. Valid lead submission (expects 200 + lead object with generated id)
 * 2. Missing required field (expects 400 validation failure)
 * 3. Duplicate submission (sends identical payload twice, expects two distinct lead IDs — documents lack of dupe detection)
 * 4. Large payload rejection (expects 413 Payload Too Large or 400 validation rejection)
 *
 * Run via: node test/test-lead-integration.mjs
 * NOTE: Assumes backend is running at http://localhost:5050.
 */

const TARGET_URL = process.env.TEST_API_URL || "http://localhost:5050/api/leads";

const SAMPLE_LEAD = {
  company_name: "Zimplats Ngezi Operations",
  contact_name: "Tafadzwa Moyo",
  email: "t.moyo@zimplats-operations.co.zw",
  phone: "+263 772 123 456",
  mine_site: "Ngezi Mine, South Portal",
  service_need: "URGENT: Overland conveyor belt splice failure on CV-04. Immediate hot vulcanizing team required.",
  urgency: "urgent"
};

async function runTests() {
  console.log("================================================================");
  console.log("   ORAC SYSTEMS — LEAD INTEGRATION TEST SUITE");
  console.log(`   Target Endpoint: ${TARGET_URL}`);
  console.log("================================================================\n");

  let passed = 0;
  let failed = 0;

  // Health check / connection test
  try {
    const healthCheck = await fetch(TARGET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    // If we get any HTTP status back (even 400), backend is up
  } catch (err) {
    console.error(`[ERROR] Unable to connect to ${TARGET_URL}: ${err.message}`);
    console.error("Please ensure the backend is running at http://localhost:5050 before running tests.\n");
    process.exit(1);
  }

  // TEST 1: Valid submission
  console.log("TEST 1: Valid Submission (CreateLeadSchema)");
  try {
    const res = await fetch(TARGET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(SAMPLE_LEAD),
    });
    const status = res.status;
    const body = await res.json().catch(() => ({}));
    const isSuccess = (status === 200 || status === 201) && body.success === true && Boolean(body.data?.id);

    if (isSuccess) {
      console.log(">> PASS: Successfully created lead");
      console.log(`   Status: ${status}`);
      console.log(`   Lead ID: ${body.data.id}`);
      console.log("   Full Response:", JSON.stringify(body, null, 2));
      passed++;
    } else {
      console.log(">> FAIL: Expected 200 with lead data");
      console.log(`   Status: ${status}`);
      console.log("   Full Response:", JSON.stringify(body, null, 2));
      failed++;
    }
  } catch (err) {
    console.log(">> FAIL: Exception during test:", err.message);
    failed++;
  }
  console.log("\n----------------------------------------------------------------\n");

  // TEST 2: Missing required field (omit company_name & contact_name)
  console.log("TEST 2: Missing Required Field (Zod Validation Failure)");
  try {
    const invalidLead = {
      email: "engineer@sample-mine.local",
      service_need: "Testing validation error",
    };
    const res = await fetch(TARGET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invalidLead),
    });
    const status = res.status;
    const body = await res.json().catch(() => ({}));
    const isValidationRejected = status === 400 && body.success === false;

    if (isValidationRejected) {
      console.log(">> PASS: Validation correctly rejected missing required fields");
      console.log(`   Status: ${status}`);
      console.log("   Full Response:", JSON.stringify(body, null, 2));
      passed++;
    } else {
      console.log(">> FAIL: Expected 400 validation failure");
      console.log(`   Status: ${status}`);
      console.log("   Full Response:", JSON.stringify(body, null, 2));
      failed++;
    }
  } catch (err) {
    console.log(">> FAIL: Exception during test:", err.message);
    failed++;
  }
  console.log("\n----------------------------------------------------------------\n");

  // TEST 3: Duplicate submission (sends identical payload twice)
  console.log("TEST 3: Duplicate Submission Behavior (Documentation of Dupe Handling)");
  console.log(">> Sending identical lead payload back-to-back...");
  try {
    const duplicatePayload = {
      ...SAMPLE_LEAD,
      contact_name: "Duplicate Check Test Contact",
      company_name: "Duplicate Mining Corp",
    };

    const res1 = await fetch(TARGET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(duplicatePayload),
    });
    const body1 = await res1.json().catch(() => ({}));

    const res2 = await fetch(TARGET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(duplicatePayload),
    });
    const body2 = await res2.json().catch(() => ({}));

    const status1 = res1.status;
    const status2 = res2.status;
    const id1 = body1.data?.id;
    const id2 = body2.data?.id;

    if (res1.ok && res2.ok && id1 && id2 && id1 !== id2) {
      console.log(">> PASS: Both requests succeeded and created separate leads (Documents NO duplicate protection on backend)");
      console.log(`   Lead #1 ID: ${id1} (Status: ${status1})`);
      console.log(`   Lead #2 ID: ${id2} (Status: ${status2})`);
      console.log("   Observation: Backend treats identical submissions as distinct leads. Client-side debounce does not prevent programmatic re-submission.");
      console.log("   Response 1:", JSON.stringify(body1, null, 2));
      console.log("   Response 2:", JSON.stringify(body2, null, 2));
      passed++;
    } else {
      console.log(">> FAIL: Unexpected duplicate submission response");
      console.log(`   Response 1 (Status ${status1}):`, JSON.stringify(body1, null, 2));
      console.log(`   Response 2 (Status ${status2}):`, JSON.stringify(body2, null, 2));
      failed++;
    }
  } catch (err) {
    console.log(">> FAIL: Exception during test:", err.message);
    failed++;
  }
  console.log("\n----------------------------------------------------------------\n");

  // TEST 4: Large payload rejection
  console.log("TEST 4: Large Payload Rejection (Oversized Request)");
  try {
    // Generate a ~5MB string
    const largeString = "X".repeat(5 * 1024 * 1024);
    const oversizedPayload = {
      ...SAMPLE_LEAD,
      service_need: largeString,
    };

    const res = await fetch(TARGET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(oversizedPayload),
    });
    const status = res.status;
    let body = {};
    try {
      body = await res.json();
    } catch {
      body = { statusText: res.statusText };
    }

    // Expecting 413 Payload Too Large or 400 Bad Request
    const isRejected = status === 413 || status === 400 || !res.ok;

    if (isRejected) {
      console.log(">> PASS: Server successfully rejected oversized payload");
      console.log(`   Status: ${status}`);
      console.log("   Full Response:", JSON.stringify(body, null, 2));
      passed++;
    } else {
      console.log(">> FAIL: Oversized payload was accepted unexpectedly");
      console.log(`   Status: ${status}`);
      console.log("   Full Response:", JSON.stringify(body, null, 2));
      failed++;
    }
  } catch (err) {
    // Connection reset or body parser abort can also trigger fetch error (e.g., ECONNRESET / fetch failed)
    console.log(">> PASS: Connection closed/rejected by server for oversized payload:", err.message);
    passed++;
  }
  console.log("\n================================================================");
  console.log(`   TEST SUMMARY: ${passed} Passed, ${failed} Failed, Total: ${passed + failed}`);
  console.log("================================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
