import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SetStateAction,
} from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  authenticateLearningAccount,
  clearLearningSession,
  createLearningRecoveryCode,
  deleteLearningAccount,
  LearningAccountError,
  learningAccountsConfigured,
  loadLearningSession,
  revokeLearningSession,
  saveLearningSession,
  syncLearningAccount,
} from "@/lib/learning-account-api";
import {
  initialProgress,
  restoreProgress,
  type LearningProgress,
} from "@/lib/learning-progress";
import { mergeAccountProgress } from "@/shared/account-progress";

const guestKey = "kannada-daily.progress.v1";
const accountKey = (id: string) => `kannada-daily.progress.account.${id}`;

type Session = NonNullable<Awaited<ReturnType<typeof loadLearningSession>>>;
type Cache = { progress: LearningProgress; baseline: LearningProgress };
type State = {
  guest: LearningProgress;
  signedIn?: Cache & { session: Session };
};
type SyncStatus = "syncing" | "synced" | "offline" | "expired";

const sanitize = (value: unknown) => restoreProgress(JSON.stringify(value));
const merge = (
  remote: LearningProgress,
  before: LearningProgress,
  after: LearningProgress,
) => sanitize(mergeAccountProgress(remote, before, after));

async function readCache(id: string): Promise<Cache> {
  const raw = await AsyncStorage.getItem(accountKey(id));
  if (!raw) return { progress: initialProgress, baseline: initialProgress };
  const record = JSON.parse(raw) as Cache;
  return {
    progress: sanitize(record.progress),
    baseline: sanitize(record.baseline),
  };
}

export function useAccountProgress() {
  const [state, setState] = useState<State>({ guest: initialProgress });
  const current = useRef(state);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("synced");
  const syncInFlight = useRef<Promise<boolean> | null>(null);
  const switchingAccount = useRef(false);
  const pendingWrites = useRef<Promise<void>>(Promise.resolve());

  const commit = useCallback((next: State) => {
    current.current = next;
    setState(next);
  }, []);

  const saveCache = useCallback((key: string, value: object) => {
    const raw = JSON.stringify(value);
    const write = pendingWrites.current.then(() =>
      AsyncStorage.setItem(key, raw),
    );
    pendingWrites.current = write.catch(() => {});
    void write.then(
      () => setStorageError(false),
      () => setStorageError(true),
    );
    return write;
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      let guest = initialProgress;
      try {
        const raw = await AsyncStorage.getItem(guestKey);
        if (raw) guest = restoreProgress(raw);
        const session = learningAccountsConfigured
          ? await loadLearningSession()
          : null;
        const cached = session
          ? await readCache(session.account.id)
          : undefined;
        if (active)
          commit({
            guest,
            signedIn: session && cached ? { ...cached, session } : undefined,
          });
      } catch {
        if (active) {
          commit({ guest });
          setStorageError(true);
        }
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [commit]);

  const setProgress = useCallback(
    (update: SetStateAction<LearningProgress>) => {
      const { guest, signedIn } = current.current;
      const previous = signedIn?.progress ?? guest;
      const progress = typeof update === "function" ? update(previous) : update;
      if (progress === previous) return;
      if (signedIn) {
        const cache = { baseline: signedIn.baseline, progress };
        commit({ guest, signedIn: { ...cache, session: signedIn.session } });
        void saveCache(accountKey(signedIn.session.account.id), cache).catch(
          () => {},
        );
      } else {
        commit({ guest: progress });
        void saveCache(guestKey, progress).catch(() => {});
      }
    },
    [commit, saveCache],
  );

  const sync = useCallback(async (): Promise<boolean> => {
    const entry = current.current.signedIn;
    if (!entry) return true;
    if (syncInFlight.current) return syncInFlight.current;
    const task = (async () => {
      setSyncStatus("syncing");
      try {
        const response = await syncLearningAccount(
          entry.session,
          entry.baseline,
          entry.progress,
        );
        const latest = current.current;
        if (latest.signedIn?.session !== entry.session) return false;
        const baseline = sanitize(response.progress);
        const progress = merge(
          baseline,
          entry.progress,
          latest.signedIn.progress,
        );
        const cache = { baseline, progress };
        if (
          JSON.stringify(cache) !==
          JSON.stringify({
            baseline: latest.signedIn.baseline,
            progress: latest.signedIn.progress,
          })
        ) {
          commit({ ...latest, signedIn: { ...cache, session: entry.session } });
          await saveCache(accountKey(entry.session.account.id), cache);
        }
        setSyncStatus("synced");
        return true;
      } catch (error) {
        setSyncStatus(
          error instanceof LearningAccountError &&
            error.code === "sign_in_required"
            ? "expired"
            : "offline",
        );
        return false;
      }
    })();
    syncInFlight.current = task;
    try {
      return await task;
    } finally {
      syncInFlight.current = null;
    }
  }, [commit, saveCache]);

  const activeAccount = state.signedIn?.session.account.id;
  const accountProgress = state.signedIn?.progress;
  useEffect(() => {
    if (!activeAccount) return;
    const delay = syncStatus === "offline" ? 20_000 : 650;
    if (syncStatus === "expired" || syncStatus === "syncing") return;
    const timer = setTimeout(() => {
      const entry = current.current.signedIn;
      if (
        !switchingAccount.current &&
        entry &&
        (syncStatus === "offline" ||
          JSON.stringify(entry.baseline) !== JSON.stringify(entry.progress))
      )
        void sync();
    }, delay);
    return () => clearTimeout(timer);
  }, [activeAccount, accountProgress, syncStatus, sync]);

  useEffect(() => {
    if (!activeAccount) return;
    void sync();
    const subscription = AppState.addEventListener("change", (mode) => {
      if (mode === "active" && !switchingAccount.current) void sync();
    });
    return () => subscription.remove();
  }, [activeAccount, sync]);

  const signIn = async (
    mode: "register" | "login",
    username: string,
    password: string,
    importGuest: boolean,
  ) => {
    switchingAccount.current = true;
    try {
      await syncInFlight.current;
      await pendingWrites.current;
      const { progress: remote, ...session } =
        await authenticateLearningAccount(mode, username, password);
      const cached = await readCache(session.account.id);
      const baseline = sanitize(remote);
      let progress = merge(baseline, cached.baseline, cached.progress);
      const { guest } = current.current;
      if (importGuest) progress = merge(progress, initialProgress, guest);
      if (!progress.onboarded && guest.onboarded) {
        progress = { ...progress, onboarded: true, language: guest.language };
      }
      const cache = { progress, baseline };
      await saveCache(accountKey(session.account.id), cache);
      await saveLearningSession(session);
      commit({ guest, signedIn: { ...cache, session } });
      await sync();
    } finally {
      switchingAccount.current = false;
    }
  };

  const signOut = async () => {
    const session = current.current.signedIn?.session;
    if (!session) return;
    switchingAccount.current = true;
    try {
      await sync();
      const latest = current.current.signedIn;
      if (!latest) return;
      await saveCache(accountKey(session.account.id), {
        baseline: latest.baseline,
        progress: latest.progress,
      });
      await revokeLearningSession(session);
      await clearLearningSession();
      commit({ guest: current.current.guest });
      setSyncStatus("synced");
    } finally {
      switchingAccount.current = false;
    }
  };

  const deleteAccount = async (password: string) => {
    const session = current.current.signedIn?.session;
    if (!session) return;
    switchingAccount.current = true;
    try {
      await syncInFlight.current;
      await deleteLearningAccount(session, password);
      commit({ guest: current.current.guest });
      setSyncStatus("synced");
      await pendingWrites.current;
      const cleanup = await Promise.allSettled([
        clearLearningSession(),
        AsyncStorage.removeItem(accountKey(session.account.id)),
      ]);
      if (cleanup.some((result) => result.status === "rejected"))
        setStorageError(true);
    } finally {
      switchingAccount.current = false;
    }
  };

  async function createRecoveryCode(password: string) {
    const session = current.current.signedIn?.session;
    if (!session) throw new LearningAccountError("sign_in_required");
    const { code } = await createLearningRecoveryCode(session, password);
    return code;
  }

  return {
    createRecoveryCode,
    progress: state.signedIn?.progress ?? state.guest,
    setProgress,
    hydrated,
    storageError,
    account: state.signedIn?.session.account,
    syncStatus,
    signIn,
    signOut,
    deleteAccount,
    sync,
  };
}
