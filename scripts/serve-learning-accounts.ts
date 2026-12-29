// Standalone account listener for loopback testing and managed HTTPS ingress.
import { readFileSync } from "node:fs";
import { createServer } from "node:https";
import { createServer as createHttpServer } from "node:http";
import { isIP } from "node:net";
import express from "express";
import { createLearningAccounts } from "../server/_core/learning-accounts";

process.umask(0o077);
const databasePath = process.env.KANNADA_ACCOUNTS_DB;
if (!databasePath)
  throw new Error("Set KANNADA_ACCOUNTS_DB to a private database path.");

const port = Number(process.env.PORT ?? "3091");
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("PORT must be a valid TCP port.");
}

const certPath = process.env.KANNADA_TEST_TLS_CERT;
const keyPath = process.env.KANNADA_TEST_TLS_KEY;
if (Boolean(certPath) !== Boolean(keyPath)) {
  throw new Error("Set both KANNADA_TEST_TLS_CERT and KANNADA_TEST_TLS_KEY.");
}
const localTlsProxy = process.env.KANNADA_TRUST_LOCAL_TLS_PROXY === "1";
const railwayEdge = process.env.KANNADA_RAILWAY_EDGE === "1";
if ([Boolean(certPath), localTlsProxy, railwayEdge].filter(Boolean).length > 1)
  throw new Error("Select one HTTPS configuration.");
const secure = Boolean(certPath || localTlsProxy || railwayEdge);
const production = process.env.NODE_ENV === "production";
const railwayDomain = process.env.RAILWAY_PUBLIC_DOMAIN;
if (railwayEdge && (!production || !railwayDomain))
  throw new Error("Railway ingress requires production mode and a public domain.");
const origin =
  process.env.KANNADA_ACCOUNT_ORIGIN ??
  (railwayEdge ? `https://${railwayDomain}` : undefined);
if (railwayEdge && origin !== `https://${railwayDomain}`)
  throw new Error("The Railway account origin must match the public domain.");
if (production && (!secure || !origin)) {
  throw new Error("Production requires HTTPS and KANNADA_ACCOUNT_ORIGIN.");
}
const browserOrigins = origin
  ? [origin]
  : [
      `${secure ? "https" : "http"}://localhost:${port}`,
      `${secure ? "https" : "http"}://127.0.0.1:${port}`,
    ];
if (process.env.KANNADA_ACCOUNT_WEB_ORIGIN)
  browserOrigins.push(process.env.KANNADA_ACCOUNT_WEB_ORIGIN);
const { router, close } = createLearningAccounts(databasePath, {
  secure,
  browserOrigins,
  audit: (event) =>
    console.info(JSON.stringify({ time: new Date().toISOString(), event })),
});
const app = express();
app.disable("x-powered-by");
if (localTlsProxy) app.set("trust proxy", "loopback");
if (railwayEdge) app.set("trust proxy", (_address: string, hop: number) => hop === 0);

app.get("/health", (_req, res) => {
  res.set("Cache-Control", "no-store").json({ ok: true });
});
if (railwayEdge) {
  app.use("/api/learning-account", (req, res, next) => {
    const clientIp = req.get("X-Real-IP");
    if (
      req.get("X-Forwarded-Proto") !== "https" ||
      req.get("X-Forwarded-Host") !== railwayDomain ||
      !req.get("X-Railway-Edge") ||
      !clientIp ||
      !isIP(clientIp)
    ) {
      res.status(403).json({ error: "https_required" });
      return;
    }
    // Use Railway's edge-provided client address instead of a forwarded chain.
    req.headers["x-forwarded-for"] = clientIp;
    next();
  });
}
app.use("/api/learning-account", router);
app.use((_req, res) => res.status(404).json({ error: "not_found" }));

const host = railwayEdge ? "0.0.0.0" : "127.0.0.1";
const ready = () =>
  console.log(`Kannada Daily account service listening on ${host}:${port}`);
const httpOptions = {
  headersTimeout: 8000,
  requestTimeout: 15000,
  keepAliveTimeout: 5000,
  maxHeaderSize: 8192,
};
const server =
  certPath && keyPath
    ? createServer(
        {
          ...httpOptions,
          cert: readFileSync(certPath),
          key: readFileSync(keyPath),
          minVersion: "TLSv1.2",
        },
        app,
      )
    : createHttpServer(httpOptions, app);
server.maxConnections = 128;
server.listen(port, host, ready);
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => server.close(close));
}
