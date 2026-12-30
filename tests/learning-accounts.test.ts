import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import express from "express";
import { expect, it } from "vitest";
import { createLearningAccounts } from "../server/_core/learning-accounts";
import { initialProgress } from "../lib/learning-progress";

const password = "testing-across-devices-only";

it("retains progress after restart and limits access to the signed-in account", async () => {
  const directory = await mkdtemp(join(tmpdir(), "kannada-accounts-"));
  const path = join(directory, "accounts.sqlite");
  const start = async () => {
    const database = createLearningAccounts(path);
    const app = express().use(database.router);
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing test server port");
    return {
      send: (route: string, body: object, token?: string) =>
        fetch(`http://127.0.0.1:${address.port}/${route}`, {
          method: "POST",
          body: JSON.stringify(body),
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }),
      close: async () => {
        const closed = once(server, "close");
        server.close();
        await closed;
        database.close();
      },
    };
  };

  let instance = await start();
  const firstDevice = { username: "practice-learner", password };
  const progress = {
    ...initialProgress,
    onboarded: true,
    language: "hi",
    saved: ["tea", "how"],
    completed: ["hello"],
    review: ["sugar"],
    reviewSchedule: {
      sugar: { stage: -1, due: "2026-12-25", updatedAt: 1798192800000 },
    },
    activity: { "2026-12-25": 5.25 },
  };
  try {
    const registration = await instance.send("register", firstDevice);
    expect(registration.status).toBe(200);
    const original = await registration.json();
    const firstUpdate = {
      accountId: original.account.id,
      before: initialProgress,
      after: progress,
    };
    expect((await instance.send("sync", firstUpdate)).status).toBe(401);
    expect(
      (await instance.send("sync", firstUpdate, original.token)).status,
    ).toBe(200);
    expect((await instance.send("logout", {}, original.token)).status).toBe(
      204,
    );
    expect(
      (await instance.send("sync", firstUpdate, original.token)).status,
    ).toBe(401);

    await instance.close();
    instance = await start();
    expect(
      (
        await instance.send("login", {
          ...firstDevice,
          password: "incorrect-password",
        })
      ).status,
    ).toBe(401);
    const restored = await (await instance.send("login", firstDevice)).json();
    expect(restored.account.id).toBe(original.account.id);
    expect(restored.progress).toEqual(progress);
    const secondDevice = await (
      await instance.send("login", firstDevice)
    ).json();
    expect(secondDevice.token).not.toBe(restored.token);
    expect(secondDevice.progress).toEqual(progress);

    const other = await (
      await instance.send("register", { username: "another-learner", password })
    ).json();
    expect((await instance.send("sync", firstUpdate, other.token)).status).toBe(
      401,
    );
    const firstChange = {
      ...progress,
      saved: ["how"],
      completed: ["hello", "tea"],
    };
    const secondChange = {
      ...progress,
      saved: ["tea", "how", "fine"],
      completed: ["hello", "market"],
    };
    await instance.send(
      "sync",
      { ...firstUpdate, before: progress, after: firstChange },
      restored.token,
    );
    const merged = await (
      await instance.send(
        "sync",
        { ...firstUpdate, before: progress, after: secondChange },
        secondDevice.token,
      )
    ).json();
    expect(merged.progress.saved).toEqual(["how", "fine"]);
    expect(merged.progress.completed).toEqual(["hello", "tea", "market"]);
    const setup = await instance.send(
      "recovery-code",
      firstDevice,
      restored.token,
    );
    expect(setup.status).toBe(200);
    const { code } = await setup.json();
    const recoveredCredentials = {
      ...firstDevice,
      password: "a-new-account-passphrase",
    };
    const reset = { ...recoveredCredentials, code };
    expect((await instance.send("recover", reset)).status).toBe(204);
    expect((await instance.send("recover", reset)).status).toBe(401);
    expect(
      (await instance.send("sync", firstUpdate, restored.token)).status,
    ).toBe(401);
    expect(
      (await instance.send("sync", firstUpdate, secondDevice.token)).status,
    ).toBe(401);
    const recovered = await (
      await instance.send("login", recoveredCredentials)
    ).json();
    expect(recovered.account.id).toBe(original.account.id);
    expect(recovered.progress).toEqual(merged.progress);
    expect(
      (
        await instance.send("delete", {
          ...firstDevice,
          password: "incorrect-password",
        })
      ).status,
    ).toBe(401);
    expect(
      (await instance.send("delete", recoveredCredentials, recovered.token))
        .status,
    ).toBe(204);
    expect(
      (await instance.send("sync", firstUpdate, restored.token)).status,
    ).toBe(401);
    expect((await instance.send("login", firstDevice)).status).toBe(401);
    expect(
      (await instance.send("sync", firstUpdate, secondDevice.token)).status,
    ).toBe(401);
  } finally {
    await instance.close();
    await rm(directory, { recursive: true, force: true });
  }
}, 15000);

it("enforces browser origins, private HTTPS transport and sanitized request errors", async () => {
  const directory = await mkdtemp(join(tmpdir(), "kannada-account-transport-"));
  const browserOrigin = "https://learn.example.test";
  const dev = createLearningAccounts(join(directory, "dev.sqlite"), {
    browserOrigins: [browserOrigin],
  });
  const secure = createLearningAccounts(join(directory, "secure.sqlite"), {
    secure: true,
    browserOrigins: [browserOrigin],
  });
  const app = express().use("/dev", dev.router).use("/secure", secure.router);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Missing test server port");
  const post = (
    route: string,
    body: string,
    headers: Record<string, string> = {},
  ) =>
    fetch(`http://127.0.0.1:${address.port}/${route}`, {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json", ...headers },
    });
  const login = JSON.stringify({
    username: "browser-learner",
    password,
    browser: true,
  });
  try {
    const denied = await post("secure/register", login, {
      Origin: browserOrigin,
    });
    expect(denied.status).toBe(403);
    expect(await denied.json()).toEqual({ error: "https_required" });
    expect(
      (
        await post("dev/register", login, {
          Origin: "https://other.example.test",
        })
      ).status,
    ).toBe(403);
    expect((await post("dev/register", login)).status).toBe(403);
    const invalid = await post("dev/register", "{", { Origin: browserOrigin });
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toEqual({ error: "invalid_request" });
    expect(
      (await post("dev/register", " ".repeat(4097), { Origin: browserOrigin }))
        .status,
    ).toBe(413);
    const registered = await post("dev/register", login, {
      Origin: browserOrigin,
    });
    expect(registered.status).toBe(200);
    expect(registered.headers.get("cache-control")).toBe("no-store");
    expect(registered.headers.get("x-content-type-options")).toBe("nosniff");
    expect(registered.headers.get("access-control-allow-origin")).toBe(
      browserOrigin,
    );
    expect(registered.headers.get("set-cookie")).toMatch(
      /HttpOnly; SameSite=Strict/i,
    );
    const cookie = registered.headers.get("set-cookie")!.split(";")[0];
    expect(await registered.json()).not.toHaveProperty("token");
    expect((await post("dev/logout", "{}", { Cookie: cookie })).status).toBe(
      403,
    );
    expect(
      (
        await post("dev/logout", "{}", {
          Cookie: cookie,
          Origin: browserOrigin,
        })
      ).status,
    ).toBe(204);
  } finally {
    const closed = once(server, "close");
    server.close();
    await closed;
    dev.close();
    secure.close();
    await rm(directory, { recursive: true, force: true });
  }
}, 15000);
