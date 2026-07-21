import { DurableObject } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import { app, sanitizeCustomerProfile, seedCustomers } from "./server.js";

app.listen(3000);
const expressHandler = httpServerHandler({ port: 3000 });
const stateRoute = /^\/api\/(?:sales-sessions|terminals|customers)(?:\/|$)/;

function json(data, status = 200) {
  return Response.json(data, { status });
}

function terminalId(value) {
  return String(value || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 80);
}

export class AppState extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map();
    this.terminals = new Map();
    this.customers = new Map();
    this.sessionStreams = new Map();
    this.terminalStreams = new Map();
    const configuredSessionTtlMs = Number(env.SESSION_TTL_MS);
    this.sessionTtlMs = Number.isFinite(configuredSessionTtlMs) && configuredSessionTtlMs > 0
      ? configuredSessionTtlMs
      : 30 * 60 * 1000;
    this.ctx.blockConcurrencyWhile(async () => {
      const snapshot = await this.ctx.storage.get("snapshot");
      this.sessions = new Map(snapshot?.sessions || []);
      this.terminals = new Map(snapshot?.terminals || []);
      this.customers = new Map(snapshot?.customers || seedCustomers.map((customer) => [customer.idNumber, sanitizeCustomerProfile(customer)]));
      await this.scheduleNextExpiration();
    });
  }

  publicSession(session) {
    if (!session) return null;
    return {
      ...session,
      displayConnected: (this.terminalStreams.get(session.terminalId)?.size || 0) > 0
    };
  }

  async persist() {
    await this.ctx.storage.put("snapshot", {
      sessions: [...this.sessions],
      terminals: [...this.terminals],
      customers: [...this.customers]
    });
  }

  removeSession(session, { notifyTerminal = true } = {}) {
    if (!session) return;
    this.sessions.delete(session.id);
    for (const entry of this.sessionStreams.get(session.id) || []) this.sendEvent(entry.writer, null, entry.remove);
    this.sessionStreams.delete(session.id);

    if (this.terminals.get(session.terminalId) === session.id) {
      this.terminals.delete(session.terminalId);
      if (notifyTerminal) {
        for (const entry of this.terminalStreams.get(session.terminalId) || []) this.sendEvent(entry.writer, null, entry.remove);
      }
    }
  }

  async scheduleNextExpiration() {
    const expirations = [...this.sessions.values()]
      .map((session) => new Date(session.expiresAt).getTime())
      .filter(Number.isFinite);
    if (!expirations.length) {
      await this.ctx.storage.deleteAlarm();
      return;
    }
    await this.ctx.storage.setAlarm(Math.max(Date.now(), Math.min(...expirations)));
  }

  async removeExpiredSessions() {
    const now = Date.now();
    let changed = false;
    for (const session of this.sessions.values()) {
      if (new Date(session.expiresAt).getTime() > now) continue;
      this.removeSession(session);
      changed = true;
    }
    if (changed) await this.persist();
    await this.scheduleNextExpiration();
  }

  async alarm() {
    await this.removeExpiredSessions();
  }

  currentTerminalSession(id) {
    const sessionId = this.terminals.get(id);
    return sessionId ? this.sessions.get(sessionId) || null : null;
  }

  sendEvent(writer, session, remove) {
    const payload = new TextEncoder().encode(`data: ${JSON.stringify(this.publicSession(session))}\n\n`);
    void writer.write(payload).catch(remove);
  }

  broadcast(session) {
    for (const entry of this.sessionStreams.get(session.id) || []) this.sendEvent(entry.writer, session, entry.remove);
    for (const entry of this.terminalStreams.get(session.terminalId) || []) this.sendEvent(entry.writer, session, entry.remove);
  }

  broadcastDisplayConnection(session) {
    for (const entry of this.sessionStreams.get(session.id) || []) this.sendEvent(entry.writer, session, entry.remove);
  }

  eventStream(request, collection, key, session) {
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();
    const entries = collection.get(key) || new Set();
    let entry;
    const remove = () => {
      entries.delete(entry);
      if (!entries.size) collection.delete(key);
      void writer.close().catch(() => {});
    };
    entry = { writer, remove };
    entries.add(entry);
    collection.set(key, entries);
    request.signal.addEventListener("abort", remove, { once: true });
    this.sendEvent(writer, session, remove);
    return new Response(stream.readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "X-Accel-Buffering": "no"
      }
    });
  }

  async fetch(request) {
    await this.removeExpiredSessions();
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === "POST" && path === "/api/sales-sessions") {
      const body = await request.json();
      const nextTerminalId = terminalId(body?.terminalId);
      if (!nextTerminalId) return json({ error: "terminalId gerekli." }, 400);
      const previousSession = this.currentTerminalSession(nextTerminalId);
      if (previousSession) this.removeSession(previousSession, { notifyTerminal: false });

      const now = new Date();
      const session = {
        id: crypto.randomUUID(),
        terminalId: nextTerminalId,
        status: "customer_lookup",
        product: null,
        customerLookupId: "",
        customer: null,
        displayProgress: "waiting",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + this.sessionTtlMs).toISOString()
      };
      this.sessions.set(session.id, session);
      this.terminals.set(nextTerminalId, session.id);
      await this.persist();
      await this.scheduleNextExpiration();
      this.broadcast(session);
      return json(this.publicSession(session), 201);
    }

    if (method === "GET" && path === "/api/customers") {
      return json([...this.customers.values()].sort((a, b) => String(a.name).localeCompare(String(b.name), "tr")));
    }

    if (method === "POST" && path === "/api/customers") {
      const customer = sanitizeCustomerProfile(await request.json());
      if (!customer) return json({ error: "Kimlik, ad, soyad, telefon, şehir ve ilçe bilgileri gerekli." }, 400);
      this.customers.set(customer.idNumber, customer);
      await this.persist();
      return json(customer, 201);
    }

    const customerMatch = path.match(/^\/api\/customers\/(\d+)$/);
    if (method === "GET" && customerMatch) {
      const customer = this.customers.get(customerMatch[1].slice(0, 11));
      return customer ? json(customer) : json({ error: "Müşteri bulunamadı." }, 404);
    }

    const sessionEventMatch = path.match(/^\/api\/sales-sessions\/([^/]+)\/events$/);
    if (method === "GET" && sessionEventMatch) {
      const session = this.sessions.get(sessionEventMatch[1]);
      if (!session) return new Response(null, { status: 404 });
      return this.eventStream(request, this.sessionStreams, session.id, session);
    }

    const sessionMatch = path.match(/^\/api\/sales-sessions\/([^/]+)$/);
    if (sessionMatch) {
      const session = this.sessions.get(sessionMatch[1]);
      if (!session) return json({ error: "Satış oturumu bulunamadı." }, 404);
      if (method === "GET") return json(this.publicSession(session));
      if (method === "PATCH") {
        const next = await request.json();
        const allowedStatuses = new Set([
          "product_input", "product_confirm", "customer_lookup", "customer_confirm", "customer_onboarding",
          "customer_review", "customer_complete", "sale_review", "sale_complete"
        ]);
        if (allowedStatuses.has(next.status)) session.status = next.status;
        if (Object.hasOwn(next, "product")) session.product = next.product || null;
        if (Object.hasOwn(next, "customerLookupId")) {
          session.customerLookupId = String(next.customerLookupId || "").replace(/\D/g, "").slice(0, 11);
        }
        if (Object.hasOwn(next, "customer")) {
          const customer = next.customer ? sanitizeCustomerProfile(next.customer) : null;
          if (next.customer && !customer) return json({ error: "Müşteri kayıt bilgileri eksik veya geçersiz." }, 400);
          if (customer && session.customerLookupId && customer.idNumber !== session.customerLookupId) {
            return json({ error: "T.C. kimlik numarası satış oturumundaki numara ile eşleşmiyor." }, 409);
          }
          session.customer = customer;
        }
        if (typeof next.displayProgress === "string") session.displayProgress = next.displayProgress.slice(0, 40);
        if (next.status === "sale_complete") {
          session.customerLookupId = "";
          session.customer = null;
        }
        if (next.status === "customer_complete" && session.customer) {
          this.customers.set(session.customer.idNumber, session.customer);
        }
        session.updatedAt = new Date().toISOString();
        session.expiresAt = new Date(Date.now() + this.sessionTtlMs).toISOString();
        await this.persist();
        await this.scheduleNextExpiration();
        this.broadcast(session);
        return json(this.publicSession(session));
      }
    }

    const terminalCurrentMatch = path.match(/^\/api\/terminals\/([^/]+)\/current$/);
    if (method === "GET" && terminalCurrentMatch) {
      return json(this.publicSession(this.currentTerminalSession(terminalId(terminalCurrentMatch[1]))));
    }

    const terminalEventMatch = path.match(/^\/api\/terminals\/([^/]+)\/events$/);
    if (method === "GET" && terminalEventMatch) {
      const nextTerminalId = terminalId(terminalEventMatch[1]);
      if (!nextTerminalId) return new Response(null, { status: 400 });
      const session = this.currentTerminalSession(nextTerminalId);
      const response = this.eventStream(request, this.terminalStreams, nextTerminalId, session);
      if (session) this.broadcastDisplayConnection(session);
      return response;
    }

    return json({ error: "Not found" }, 404);
  }
}

export default {
  fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (stateRoute.test(path)) {
      return env.APP_STATE.getByName("global").fetch(request);
    }
    return expressHandler.fetch(request, env, ctx);
  }
};
