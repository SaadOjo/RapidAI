import { randomUUID } from "node:crypto";
import { sanitizeCustomerProfile, seedCustomers } from "../customerProfiles.js";

function registerStateRoutes(app, { cloudflareRuntime }) {
const salesSessions = new Map();
const terminalSessions = new Map();
const sessionStreams = new Map();
const terminalStreams = new Map();
const terminalDisplayConnections = new Map();
const configuredSessionTtlMs = Number(process.env.SESSION_TTL_MS);
const sessionTtlMs = Number.isFinite(configuredSessionTtlMs) && configuredSessionTtlMs > 0
  ? configuredSessionTtlMs
  : 30 * 60 * 1000;
const configuredCleanupIntervalMs = Number(process.env.SESSION_CLEANUP_INTERVAL_MS);
const sessionCleanupIntervalMs = Number.isFinite(configuredCleanupIntervalMs) && configuredCleanupIntervalMs > 0
  ? configuredCleanupIntervalMs
  : Math.min(60_000, sessionTtlMs);
function sanitizeTerminalId(value) {
  return String(value || "")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .slice(0, 80);
}

function publicSession(session) {
  if (!session) return null;
  return {
    ...session,
    displayConnected: (terminalDisplayConnections.get(session.terminalId) || 0) > 0
  };
}

const customerProfiles = new Map(
  seedCustomers
    .map((customer) => sanitizeCustomerProfile(customer))
    .filter(Boolean)
    .map((customer) => [customer.idNumber, customer])
);

function upsertCustomerProfile(value) {
  const customer = sanitizeCustomerProfile(value);
  if (!customer) return null;
  customerProfiles.set(customer.idNumber, customer);
  return { ...customer };
}

function customerProfileList() {
  return Array.from(customerProfiles.values()).sort((left, right) =>
    left.name.localeCompare(right.name, "tr-TR")
  );
}

function writeEvent(response, payload) {
  response.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function addStream(collection, key, response) {
  const streams = collection.get(key) || new Set();
  streams.add(response);
  collection.set(key, streams);
  return () => {
    streams.delete(response);
    if (!streams.size) collection.delete(key);
  };
}

function broadcastSession(session) {
  const payload = publicSession(session);
  for (const response of sessionStreams.get(session.id) || []) writeEvent(response, payload);
  for (const response of terminalStreams.get(session.terminalId) || []) writeEvent(response, payload);
}

function broadcastDisplayConnection(session) {
  const payload = publicSession(session);
  for (const response of sessionStreams.get(session.id) || []) writeEvent(response, payload);
}

function removeSalesSession(session, { notifyTerminal = true } = {}) {
  if (!session) return;
  salesSessions.delete(session.id);
  for (const response of sessionStreams.get(session.id) || []) writeEvent(response, null);
  sessionStreams.delete(session.id);

  if (terminalSessions.get(session.terminalId) === session.id) {
    terminalSessions.delete(session.terminalId);
    if (notifyTerminal) {
      for (const response of terminalStreams.get(session.terminalId) || []) writeEvent(response, null);
    }
  }
}

function createSalesSession(terminalId) {
  const previousSession = currentTerminalSession(terminalId);
  if (previousSession) removeSalesSession(previousSession, { notifyTerminal: false });

  const now = new Date();
  const session = {
    id: randomUUID(),
    terminalId,
    status: "customer_lookup",
    product: null,
    customerLookupId: "",
    customer: null,
    displayProgress: "waiting",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + sessionTtlMs).toISOString()
  };
  salesSessions.set(session.id, session);
  terminalSessions.set(terminalId, session.id);
  return session;
}

function currentTerminalSession(terminalId) {
  const sessionId = terminalSessions.get(terminalId);
  return sessionId ? salesSessions.get(sessionId) || null : null;
}

if (!cloudflareRuntime) {
  setInterval(() => {
    const now = Date.now();
    for (const session of salesSessions.values()) {
      if (new Date(session.expiresAt).getTime() > now) continue;
      removeSalesSession(session);
    }
  }, sessionCleanupIntervalMs).unref();
}

app.post("/api/sales-sessions", (req, res) => {
  const terminalId = sanitizeTerminalId(req.body?.terminalId);
  if (!terminalId) {
    res.status(400).json({ error: "terminalId gerekli." });
    return;
  }

  const session = createSalesSession(terminalId);
  broadcastSession(session);
  res.status(201).json(publicSession(session));
});

app.get("/api/customers", (_req, res) => {
  res.json(customerProfileList());
});

app.get("/api/customers/:idNumber", (req, res) => {
  const idNumber = String(req.params.idNumber || "").replace(/\D/g, "").slice(0, 11);
  const customer = customerProfiles.get(idNumber);
  if (!customer) {
    res.status(404).json({ error: "Müşteri bulunamadı." });
    return;
  }
  res.json({ ...customer });
});

app.post("/api/customers", (req, res) => {
  const customer = upsertCustomerProfile(req.body);
  if (!customer) {
    res.status(400).json({ error: "Kimlik, ad, soyad, telefon, şehir ve ilçe bilgileri gerekli." });
    return;
  }
  res.status(201).json(customer);
});

app.get("/api/sales-sessions/:id", (req, res) => {
  const session = salesSessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: "Satış oturumu bulunamadı." });
    return;
  }
  res.json(publicSession(session));
});

app.patch("/api/sales-sessions/:id", (req, res) => {
  const session = salesSessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: "Satış oturumu bulunamadı." });
    return;
  }

  const allowedStatuses = new Set([
    "product_input",
    "product_confirm",
    "customer_lookup",
    "customer_confirm",
    "customer_onboarding",
    "customer_review",
    "customer_complete",
    "sale_review",
    "sale_complete"
  ]);
  const next = req.body || {};
  if (allowedStatuses.has(next.status)) session.status = next.status;
  if (Object.hasOwn(next, "product")) session.product = next.product || null;
  if (Object.hasOwn(next, "customerLookupId")) {
    session.customerLookupId = String(next.customerLookupId || "").replace(/\D/g, "").slice(0, 11);
  }
  if (Object.hasOwn(next, "customer")) {
    const customer = next.customer ? sanitizeCustomerProfile(next.customer) : null;
    if (next.customer && !customer) {
      res.status(400).json({ error: "Müşteri kayıt bilgileri eksik veya geçersiz." });
      return;
    }
    if (customer && session.customerLookupId && customer.idNumber !== session.customerLookupId) {
      res.status(409).json({ error: "T.C. kimlik numarası satış oturumundaki numara ile eşleşmiyor." });
      return;
    }
    session.customer = customer;
  }
  if (typeof next.displayProgress === "string") {
    session.displayProgress = next.displayProgress.slice(0, 40);
  }
  if (next.status === "sale_complete") {
    session.customerLookupId = "";
    session.customer = null;
  }
  if (next.status === "customer_complete" && session.customer) {
    session.customer = upsertCustomerProfile(session.customer) || session.customer;
  }
  session.updatedAt = new Date().toISOString();
  session.expiresAt = new Date(Date.now() + sessionTtlMs).toISOString();
  broadcastSession(session);
  res.json(publicSession(session));
});

app.get("/api/sales-sessions/:id/events", (req, res) => {
  const session = salesSessions.get(req.params.id);
  if (!session) {
    res.status(404).end();
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  const remove = addStream(sessionStreams, session.id, res);
  writeEvent(res, publicSession(session));
  req.on("close", remove);
});

app.get("/api/terminals/:terminalId/current", (req, res) => {
  const terminalId = sanitizeTerminalId(req.params.terminalId);
  res.json(publicSession(currentTerminalSession(terminalId)));
});

app.get("/api/terminals/:terminalId/events", (req, res) => {
  const terminalId = sanitizeTerminalId(req.params.terminalId);
  if (!terminalId) {
    res.status(400).end();
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  const removeStream = addStream(terminalStreams, terminalId, res);
  terminalDisplayConnections.set(terminalId, (terminalDisplayConnections.get(terminalId) || 0) + 1);
  const session = currentTerminalSession(terminalId);
  writeEvent(res, publicSession(session));
  if (session) broadcastDisplayConnection(session);

  req.on("close", () => {
    removeStream();
    const count = Math.max(0, (terminalDisplayConnections.get(terminalId) || 1) - 1);
    if (count) terminalDisplayConnections.set(terminalId, count);
    else terminalDisplayConnections.delete(terminalId);
    const current = currentTerminalSession(terminalId);
    if (current) broadcastDisplayConnection(current);
  });
});
}

export { registerStateRoutes };
