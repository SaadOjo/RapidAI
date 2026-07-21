const cloudflareRuntime = process.env.RUNTIME === "cloudflare";
if (!cloudflareRuntime) await import("dotenv/config");

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sanitizeCustomerProfile, seedCustomers } from "./server/customerProfiles.js";
import { registerAiRoutes } from "./server/routes/ai.js";
import { registerStateRoutes } from "./server/routes/state.js";

const __dirname = cloudflareRuntime ? "" : path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json({ limit: "1mb" }));
registerStateRoutes(app, { cloudflareRuntime });
registerAiRoutes(app);

export { app, sanitizeCustomerProfile, seedCustomers };

if (!cloudflareRuntime) {
  if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 5173);
  const host = process.env.HOST || "127.0.0.1";
  const tlsCertFile = String(process.env.TLS_CERT_FILE || "").trim();
  const tlsKeyFile = String(process.env.TLS_KEY_FILE || "").trim();
  if (Boolean(tlsCertFile) !== Boolean(tlsKeyFile)) {
    throw new Error("TLS_CERT_FILE and TLS_KEY_FILE must be configured together.");
  }

  const server = tlsCertFile
    ? (await import("node:https")).createServer({
        cert: (await import("node:fs")).readFileSync(path.resolve(__dirname, tlsCertFile)),
        key: (await import("node:fs")).readFileSync(path.resolve(__dirname, tlsKeyFile))
      }, app)
    : app;
  const protocol = tlsCertFile ? "https" : "http";
  server.listen(port, host, () => {
    console.log(`Sales demo running at ${protocol}://${host}:${port}`);
  });
}
