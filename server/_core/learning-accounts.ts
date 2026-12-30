import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { closeSync, constants, fstatSync, openSync, statSync } from "node:fs";
import { dirname } from "node:path";
import {
  Router,
  json,
  type ErrorRequestHandler,
  type Request,
  type RequestHandler,
  type Response,
} from "express";
import { rateLimit } from "express-rate-limit";
import { parse as parseCookie } from "cookie";
import { z } from "zod";
import {
  accountProgressSchema,
  initialAccountProgress,
  mergeAccountProgress,
} from "../../shared/account-progress";
import { accountDeletionPage } from "./account-deletion-page";

const cookieName = "kannada_account";
const lifetime = 30 * 24 * 60 * 60 * 1000;
const progressSizeLimit = 80 * 1024;
const sessionLimit = 12;
const credentials = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9_.-]{2,29}$/),
  password: z.string().min(15).max(128),
  browser: z.boolean().default(false),
});
const recoveryRequest = credentials.extend({
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-f0-9]{48}$/),
});
const syncRequest = z.object({
  accountId: z.uuid(),
  before: accountProgressSchema,
  after: accountProgressSchema,
});
const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function passwordKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      },
    );
  });
}

type Account = {
  id: string;
  username: string;
  salt: string;
  passwordKey: string;
  progress: string;
};

type AccountOptions = {
  secure?: boolean;
  browserOrigins?: readonly string[];
  audit?: (event: string) => void;
};

function checkPrivateDatabase(path: string) {
  const folder = statSync(dirname(path));
  if (
    !folder.isDirectory() ||
    folder.uid !== process.getuid?.() ||
    (folder.mode & 0o077) !== 0
  ) {
    throw new Error(
      "Account database directory must be private and owned by the service user.",
    );
  }
  const descriptor = openSync(
    path,
    constants.O_CREAT | constants.O_RDWR | constants.O_NOFOLLOW,
    0o600,
  );
  try {
    const file = fstatSync(descriptor);
    if (
      !file.isFile() ||
      file.uid !== folder.uid ||
      (file.mode & 0o077) !== 0
    ) {
      throw new Error(
        "Account database must be a private regular file owned by the service user.",
      );
    }
  } finally {
    closeSync(descriptor);
  }
}

export function createLearningAccounts(
  path: string,
  {
    secure = false,
    browserOrigins = [],
    audit = () => {},
  }: AccountOptions = {},
) {
  const approvedOrigins = new Set(
    browserOrigins.map((origin) => {
      const url = new URL(origin);
      if (
        url.origin !== origin ||
        (url.protocol !== "https:" && (secure || url.protocol !== "http:"))
      ) {
        throw new Error(
          "Account browser origins must be exact origins and use HTTPS on secure deployments.",
        );
      }
      return url.origin;
    }),
  );
  if (secure) checkPrivateDatabase(path);
  // Load the prefix-only Node built-in without routing it through Vite.
  const { DatabaseSync } = process.getBuiltinModule(
    "node:sqlite",
  ) as typeof import("node:sqlite");
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS learning_accounts (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      salt TEXT NOT NULL,
      passwordKey TEXT NOT NULL,
      progress TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS learning_sessions (
      tokenHash TEXT PRIMARY KEY,
      accountId TEXT NOT NULL REFERENCES learning_accounts(id) ON DELETE CASCADE,
      expiresAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS learning_recovery (
      accountId TEXT PRIMARY KEY REFERENCES learning_accounts(id) ON DELETE CASCADE,
      codeHash TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS learning_sessions_account_expiry ON learning_sessions(accountId, expiresAt);
    CREATE INDEX IF NOT EXISTS learning_sessions_expiry ON learning_sessions(expiresAt);
  `);
  const findAccount = db.prepare(
    "SELECT * FROM learning_accounts WHERE username = ?",
  );
  const saveAccount = db.prepare(
    "INSERT OR IGNORE INTO learning_accounts VALUES (?, ?, ?, ?, ?)",
  );
  const findSession = db.prepare(`
    SELECT learning_accounts.* FROM learning_accounts JOIN learning_sessions
    ON learning_sessions.accountId = learning_accounts.id
    WHERE learning_sessions.tokenHash = ? AND learning_sessions.expiresAt > ?
  `);
  const saveSession = db.prepare(
    "INSERT INTO learning_sessions VALUES (?, ?, ?)",
  );
  const limitSessions = db.prepare(`
    DELETE FROM learning_sessions WHERE accountId = ? AND tokenHash IN (
      SELECT tokenHash FROM learning_sessions WHERE accountId = ? ORDER BY expiresAt DESC, rowid DESC LIMIT -1 OFFSET ?
    )
  `);
  const deleteSession = db.prepare(
    "DELETE FROM learning_sessions WHERE tokenHash = ?",
  );
  const purgeSessions = db.prepare(
    "DELETE FROM learning_sessions WHERE expiresAt <= ?",
  );
  const deleteAccount = db.prepare(
    "DELETE FROM learning_accounts WHERE id = ?",
  );
  const updateProgress = db.prepare(
    "UPDATE learning_accounts SET progress = ? WHERE id = ?",
  );
  const saveRecovery = db.prepare(
    "INSERT INTO learning_recovery VALUES (?, ?) ON CONFLICT(accountId) DO UPDATE SET codeHash = excluded.codeHash",
  );
  const findRecovery = db.prepare(
    "SELECT accountId FROM learning_recovery WHERE accountId = ? AND codeHash = ?",
  );
  const consumeRecovery = db.prepare(
    "DELETE FROM learning_recovery WHERE accountId = ? AND codeHash = ?",
  );
  const updatePassword = db.prepare(
    "UPDATE learning_accounts SET salt = ?, passwordKey = ? WHERE id = ?",
  );
  const revokeAccountSessions = db.prepare(
    "DELETE FROM learning_sessions WHERE accountId = ?",
  );
  const dummySalt = randomBytes(24).toString("hex");
  const dummyKey = randomBytes(64);
  const cookieOptions = {
    httpOnly: true,
    secure,
    sameSite: "strict" as const,
    path: "/api/learning-account",
  };
  const router = Router();

  router.use((req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
    });
    if (secure && !req.secure) {
      res.status(403).json({ error: "https_required" });
      return;
    }
    if (secure) res.set("Strict-Transport-Security", "max-age=31536000");
    const origin = req.get("Origin");
    res.vary("Origin");
    if (origin && !approvedOrigins.has(origin)) {
      res.status(403).json({ error: "origin_not_allowed" });
      return;
    }
    if (origin) {
      res.set({
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    if (
      req.method === "POST" &&
      !origin &&
      parseCookie(req.headers.cookie ?? "")[cookieName]
    ) {
      res.status(403).json({ error: "origin_required" });
      return;
    }
    if (req.method === "POST" && !req.is("application/json")) {
      res.status(415).json({ error: "invalid_request" });
      return;
    }
    next();
  });
  const smallJson = json({ limit: "4kb", inflate: false });
  const progressJson = json({ limit: "192kb", inflate: false });

  const authLimit = rateLimit({
    windowMs: 15 * 60_000,
    limit: 12,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "too_many_attempts" },
  });
  const syncLimit = rateLimit({
    windowMs: 60_000,
    limit: 180,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "too_many_attempts" },
  });
  const usernameLimit = rateLimit({
    windowMs: 15 * 60_000,
    limit: 8,
    skipSuccessfulRequests: true,
    keyGenerator: (_req, res) => hashToken(res.locals.credentials.username),
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "too_many_attempts" },
  });
  const run =
    (handler: (req: Request, res: Response) => Promise<void>): RequestHandler =>
    (req, res, next) => {
      void handler(req, res).catch(next);
    };

  const validateCredentials: RequestHandler = (req, res, next) => {
    const input = credentials.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: "invalid_credentials" });
      return;
    }
    if (input.data.browser && !req.get("Origin")) {
      res.status(403).json({ error: "origin_required" });
      return;
    }
    res.locals.credentials = input.data;
    next();
  };
  const authMiddleware = [
    authLimit,
    smallJson,
    validateCredentials,
    usernameLimit,
  ];
  let activeHashes = 0;
  const authenticate =
    (create: boolean) => async (req: Request, res: Response) => {
      if (activeHashes >= 2) {
        res.status(429).json({ error: "too_many_attempts" });
        return;
      }
      activeHashes++;
      try {
        const { username, password } = res.locals.credentials as z.infer<
          typeof credentials
        >;
        const browser = Boolean(req.get("Origin"));
        let account = findAccount.get(username) as Account | undefined;
        if (create) {
          const salt = randomBytes(24).toString("hex");
          const key = await passwordKey(password, salt);
          const id = randomUUID();
          const progress = JSON.stringify(initialAccountProgress);
          if (
            !saveAccount.run(id, username, salt, key.toString("hex"), progress)
              .changes
          ) {
            res.status(409).json({ error: "username_unavailable" });
            return;
          }
          account = {
            id,
            username,
            salt,
            passwordKey: key.toString("hex"),
            progress,
          };
        } else {
          const key = await passwordKey(password, account?.salt ?? dummySalt);
          const expected = account
            ? Buffer.from(account.passwordKey, "hex")
            : dummyKey;
          if (
            !timingSafeEqual(key, expected) ||
            !account ||
            (findAccount.get(username) as Account | undefined)?.passwordKey !==
              account.passwordKey
          ) {
            audit("login_denied");
            res.status(401).json({ error: "incorrect_credentials" });
            return;
          }
        }
        const now = Date.now();
        const token = randomBytes(32).toString("base64url");
        const previous = sessionHash(req);
        if (previous) deleteSession.run(previous);
        purgeSessions.run(now);
        saveSession.run(hashToken(token), account.id, now + lifetime);
        limitSessions.run(account.id, account.id, sessionLimit);
        if (browser) {
          res.cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime });
        }
        res.json({
          account: { id: account.id, username: account.username },
          progress: JSON.parse(account.progress),
          ...(browser ? {} : { token }),
        });
        audit(create ? "account_registered" : "session_created");
      } finally {
        activeHashes--;
      }
    };
  router.get("/delete-account", accountDeletionPage);
  router.post("/register", authMiddleware, run(authenticate(true)));
  router.post("/login", authMiddleware, run(authenticate(false)));

  router.post(
    "/recovery-code",
    authMiddleware,
    run(async (req, res) => {
      const token = sessionHash(req);
      const account =
        token && (findSession.get(token, Date.now()) as Account | undefined);
      const { username, password } = res.locals.credentials as z.infer<
        typeof credentials
      >;
      if (!account || account.username !== username) {
        res.status(401).json({ error: "sign_in_required" });
        return;
      }
      if (activeHashes >= 2) {
        res.status(429).json({ error: "too_many_attempts" });
        return;
      }
      activeHashes++;
      try {
        const key = await passwordKey(password, account.salt);
        const latest = findSession.get(token, Date.now()) as
          | Account
          | undefined;
        if (
          !latest ||
          latest.passwordKey !== account.passwordKey ||
          !timingSafeEqual(key, Buffer.from(account.passwordKey, "hex"))
        ) {
          res.status(401).json({ error: "incorrect_credentials" });
          return;
        }
        const code = randomBytes(24).toString("hex");
        saveRecovery.run(account.id, hashToken(code));
        res.json({ code });
        audit("recovery_code_created");
      } finally {
        activeHashes--;
      }
    }),
  );

  router.post(
    "/recover",
    ...authMiddleware,
    run(async (req, res) => {
      const input = recoveryRequest.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ error: "invalid_recovery" });
        return;
      }
      const { username, password, code } = input.data;
      const account = findAccount.get(username) as Account | undefined;
      const digest = hashToken(code);
      if (!account || !findRecovery.get(account.id, digest)) {
        res.status(401).json({ error: "invalid_recovery" });
        return;
      }
      if (activeHashes >= 2) {
        res.status(429).json({ error: "too_many_attempts" });
        return;
      }
      activeHashes++;
      try {
        const salt = randomBytes(24).toString("hex");
        const key = await passwordKey(password, salt);
        db.exec("BEGIN IMMEDIATE");
        try {
          if (!consumeRecovery.run(account.id, digest).changes) {
            db.exec("ROLLBACK");
            res.status(401).json({ error: "invalid_recovery" });
            return;
          }
          updatePassword.run(salt, key.toString("hex"), account.id);
          revokeAccountSessions.run(account.id);
          db.exec("COMMIT");
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
        res.clearCookie(cookieName, cookieOptions).sendStatus(204);
        audit("account_recovered");
      } finally {
        activeHashes--;
      }
    }),
  );

  router.post(
    "/delete",
    authMiddleware,
    run(async (req, res) => {
      if (activeHashes >= 2) {
        res.status(429).json({ error: "too_many_attempts" });
        return;
      }
      activeHashes++;
      try {
        const { username, password } = res.locals.credentials as z.infer<
          typeof credentials
        >;
        const account = findAccount.get(username) as Account | undefined;
        const key = await passwordKey(password, account?.salt ?? dummySalt);
        if (
          !timingSafeEqual(
            key,
            account ? Buffer.from(account.passwordKey, "hex") : dummyKey,
          ) ||
          !account
        ) {
          res.status(401).json({ error: "incorrect_credentials" });
          return;
        }
        deleteAccount.run(account.id);
        const hash = sessionHash(req);
        if (hash && !findSession.get(hash, Date.now()))
          res.clearCookie(cookieName, cookieOptions);
        res.sendStatus(204);
        audit("account_deleted");
      } finally {
        activeHashes--;
      }
    }),
  );

  function sessionHash(req: Request) {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(
      req.headers.authorization ?? "",
    );
    const cookie = parseCookie(req.headers.cookie ?? "")[cookieName];
    const token = req.headers.authorization === undefined ? cookie : match?.[1];
    return token && /^[A-Za-z0-9_-]{43}$/.test(token)
      ? hashToken(token)
      : undefined;
  }

  router.post("/sync", syncLimit, progressJson, (req, res) => {
    const input = syncRequest.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: "invalid_progress" });
      return;
    }
    const hash = sessionHash(req);
    if (!hash) {
      res.status(401).json({ error: "sign_in_required" });
      return;
    }
    db.exec("BEGIN IMMEDIATE");
    try {
      const account = hash
        ? (findSession.get(hash, Date.now()) as Account | undefined)
        : undefined;
      if (!account || account.id !== input.data.accountId) {
        db.exec("ROLLBACK");
        res.status(401).json({ error: "sign_in_required" });
        return;
      }
      const progress = mergeAccountProgress(
        JSON.parse(account.progress),
        input.data.before,
        input.data.after,
      );
      const serialized = JSON.stringify(progress);
      if (
        !accountProgressSchema.safeParse(progress).success ||
        Buffer.byteLength(serialized) > progressSizeLimit
      ) {
        db.exec("ROLLBACK");
        res.status(413).json({ error: "progress_too_large" });
        return;
      }
      updateProgress.run(serialized, account.id);
      db.exec("COMMIT");
      res.json({ progress });
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  });

  router.post("/logout", syncLimit, smallJson, (req, res) => {
    const hash = sessionHash(req);
    if (hash) deleteSession.run(hash);
    res.clearCookie(cookieName, cookieOptions).sendStatus(204);
  });
  const handleError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    const status =
      error.status === 400 || error.status === 413 || error.status === 415
        ? (error.status as number)
        : 500;
    if (status === 500) audit("account_service_error");
    res
      .status(status)
      .json({ error: status === 500 ? "unavailable" : "invalid_request" });
  };
  router.use(handleError);
  return { router, close: () => db.close() };
}
