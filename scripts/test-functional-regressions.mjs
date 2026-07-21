import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { sanitizeExtractedCustomerDetails } from "../server/customerDetails.js";
import { sanitizeCustomerProfile } from "../server/customerProfiles.js";
import { catalogFromRequest } from "../server/routes/ai.js";
import { fetchCustomerProfile } from "../src/api/customers.js";
import { normalizeCustomerProfile } from "../src/lib/customer.js";

const projectRoot = new URL("../", import.meta.url);
const port = 53000 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;

function createEventReader(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  async function next(timeoutMs = 2500) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const separator = buffer.indexOf("\n\n");
      if (separator >= 0) {
        const block = buffer.slice(0, separator);
        buffer = buffer.slice(separator + 2);
        const data = block.split("\n").find((line) => line.startsWith("data: "))?.slice(6);
        if (data !== undefined) return JSON.parse(data);
        continue;
      }

      const remaining = Math.max(1, deadline - Date.now());
      const result = await Promise.race([
        reader.read(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timed out waiting for SSE event.")), remaining))
      ]);
      if (result.done) throw new Error("SSE stream ended before the expected event.");
      buffer += decoder.decode(result.value, { stream: true }).replace(/\r\n/g, "\n");
    }
    throw new Error("Timed out waiting for SSE event.");
  }

  return { next, close: () => reader.cancel().catch(() => {}) };
}

async function waitForServer(child) {
  let output = "";
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });

  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Test server exited early.\n${output}`);
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Test server did not start.\n${output}`);
}

async function jsonRequest(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const payload = await response.json().catch(() => null);
  return { response, payload };
}

async function testCustomerCompatibility() {
  const catalog = Array.from({ length: 57 }, (_, index) => ({
    code: `P-${index + 1}`,
    name: `Product ${index + 1}`
  }));
  assert.equal(catalogFromRequest(catalog).length, 57, "the complete current catalog should reach interpretation");

  const migrated = normalizeCustomerProfile({
    idNumber: "12345678910",
    firstName: "Ayşe",
    lastName: "Yılmaz",
    phone: "05321234567",
    city: "İstanbul",
    state: "Kadıköy"
  });
  assert.equal(migrated.district, "Kadıköy", "legacy state should migrate to district");
  assert.equal(sanitizeCustomerProfile({
    ...migrated,
    district: "",
    state: "Kadıköy"
  }).district, "Kadıköy", "server profiles should migrate the legacy state field");

  const normalizedDetails = sanitizeExtractedCustomerDetails({
    firstName: "ayşe",
    neighborhood: "moda Mahallesi"
  }, ["firstName", "neighborhood"]);
  assert.deepEqual(normalizedDetails, {
    firstName: "Ayşe",
    neighborhood: "Moda"
  });

  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ error: "missing" }), { status: 404 });
    assert.equal(await fetchCustomerProfile("00000000000"), null, "404 should mean customer not found");

    globalThis.fetch = async () => new Response(JSON.stringify({ error: "temporary failure" }), {
      status: 503,
      headers: { "Content-Type": "application/json" }
    });
    await assert.rejects(() => fetchCustomerProfile("00000000000"), /temporary failure/);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

async function testSessionLifecycle() {
  const child = spawn(process.execPath, ["server.js"], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOST: "127.0.0.1",
      PORT: String(port),
      OPENAI_API_KEY: "",
      PIPELINE_DEBUG: "false",
      SESSION_TTL_MS: "700",
      SESSION_CLEANUP_INTERVAL_MS: "25"
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  const streams = [];
  try {
    await waitForServer(child);
    const terminalId = "functional-regression-terminal";
    const createOptions = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ terminalId })
    };

    const first = await jsonRequest("/api/sales-sessions", createOptions);
    assert.equal(first.response.status, 201);

    const oldSessionResponse = await fetch(`${baseUrl}/api/sales-sessions/${first.payload.id}/events`);
    const oldSessionEvents = createEventReader(oldSessionResponse);
    streams.push(oldSessionEvents);
    assert.equal((await oldSessionEvents.next()).id, first.payload.id);

    const terminalResponse = await fetch(`${baseUrl}/api/terminals/${terminalId}/events`);
    const terminalEvents = createEventReader(terminalResponse);
    streams.push(terminalEvents);
    assert.equal((await terminalEvents.next()).id, first.payload.id);
    assert.equal((await oldSessionEvents.next()).displayConnected, true, "representative should see the display connection");

    const second = await jsonRequest("/api/sales-sessions", createOptions);
    assert.equal(second.response.status, 201);
    assert.notEqual(second.payload.id, first.payload.id);
    assert.equal(await oldSessionEvents.next(), null, "replaced session should be invalidated");
    assert.equal((await terminalEvents.next()).id, second.payload.id, "terminal should receive the replacement session");

    const oldLookup = await fetch(`${baseUrl}/api/sales-sessions/${first.payload.id}`);
    assert.equal(oldLookup.status, 404, "replaced session should no longer be mutable");

    assert.equal(await terminalEvents.next(), null, "terminal should be cleared when the current session expires");
    const current = await jsonRequest(`/api/terminals/${terminalId}/current`);
    assert.equal(current.payload, null);
  } finally {
    await Promise.all(streams.map((stream) => stream.close()));
    child.kill("SIGTERM");
    await new Promise((resolve) => child.once("exit", resolve));
  }
}

await testCustomerCompatibility();
await testSessionLifecycle();
console.log("Functional regression tests passed.");
