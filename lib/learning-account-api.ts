import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { API_BASE_URL } from "@/constants/oauth";
import type { LearningProgress } from "./learning-progress";

export type LearningAccount = { id: string; username: string };
type LearningSession = { account: LearningAccount; token?: string };
const sessionKey = "kannada-daily.account-session.v1";
const browser = Platform.OS === "web";
const sessionOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const baseUrl = (() => {
  try {
    const url = new URL(API_BASE_URL);
    if (
      url.protocol === "https:" ||
      (browser &&
        __DEV__ &&
        url.protocol === "http:" &&
        ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname))
    )
      return url.origin;
  } catch {
    return "";
  }
  return "";
})();

export const offlineGuestOnly =
  Constants.expoConfig?.extra?.offlineGuestOnly === true;
export const learningAccountsConfigured = !offlineGuestOnly && Boolean(baseUrl);

export class LearningAccountError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

export async function loadLearningSession(): Promise<LearningSession | null> {
  const raw = browser
    ? await AsyncStorage.getItem(sessionKey)
    : await SecureStore.getItemAsync(sessionKey, sessionOptions);
  return raw ? (JSON.parse(raw) as LearningSession) : null;
}

export async function saveLearningSession(session: LearningSession) {
  const raw = JSON.stringify(session);
  if (browser) await AsyncStorage.setItem(sessionKey, raw);
  else await SecureStore.setItemAsync(sessionKey, raw, sessionOptions);
}

export async function clearLearningSession() {
  if (browser) await AsyncStorage.removeItem(sessionKey);
  else await SecureStore.deleteItemAsync(sessionKey, sessionOptions);
}

async function request<T>(
  route: string,
  body: object,
  session?: LearningSession,
): Promise<T> {
  if (!learningAccountsConfigured)
    throw new LearningAccountError("not_configured");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(`${baseUrl}/api/learning-account/${route}`, {
      method: "POST",
      credentials: browser ? "include" : "omit",
      headers: {
        "Content-Type": "application/json",
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.status === 204) return undefined as T;
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new LearningAccountError(data?.error ?? "unavailable");
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const authenticateLearningAccount = (
  mode: "login" | "register",
  username: string,
  password: string,
) =>
  request<LearningSession & { progress: LearningProgress }>(mode, {
    username,
    password,
    browser,
  });

export const syncLearningAccount = (
  session: LearningSession,
  before: LearningProgress,
  after: LearningProgress,
) =>
  request<{ progress: LearningProgress }>(
    "sync",
    { accountId: session.account.id, before, after },
    session,
  );

export const revokeLearningSession = (session: LearningSession) =>
  request<void>("logout", {}, session);

export const deleteLearningAccount = (
  session: LearningSession,
  password: string,
) =>
  request<void>(
    "delete",
    { username: session.account.username, password },
    session,
  );

export const createLearningRecoveryCode = (
  session: LearningSession,
  password: string,
) =>
  request<{ code: string }>(
    "recovery-code",
    { username: session.account.username, password },
    session,
  );

export const recoverLearningAccount = (
  username: string,
  code: string,
  password: string,
) => request<void>("recover", { username, code, password });
