import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { createCorsMiddleware } from "./cors";
import { clearLegacySessionCookie } from "./cookies";

async function startServer() {
  const app = express();
  const server = createServer(app);

  const accountsDatabase = process.env.KANNADA_ACCOUNTS_DB;
  if (accountsDatabase) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Run the dedicated account service for production accounts.",
      );
    }
    const { createLearningAccounts } = await import("./learning-accounts");
    const { router } = createLearningAccounts(accountsDatabase, {
      browserOrigins: [
        process.env.EXPO_WEB_PREVIEW_URL,
        process.env.EXPO_PACKAGER_PROXY_URL,
      ].filter((value): value is string => Boolean(value)),
    });
    app.use("/api/learning-account", router);
  }

  app.use(createCorsMiddleware());
  app.use(clearLegacySessionCookie());

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const port = parseInt(process.env.PORT || "3000");
  server.listen({ port, host: process.env.HOST }, () => {
    console.log("[api] server listening");
  });
}

startServer().catch(() => {
  console.error("[api] server failed to start");
  process.exitCode = 1;
});
