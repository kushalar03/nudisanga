import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionButton, Eyebrow, Panel, palette } from "@/components/orbit-ui";
import { tr, type Lang } from "@/content/conversations";
import {
  LearningAccountError,
  learningAccountsConfigured,
  offlineGuestOnly,
} from "@/lib/learning-account-api";
import type { useAccountProgress } from "@/hooks/use-account-progress";

type Accounts = Pick<
  ReturnType<typeof useAccountProgress>,
  "account" | "signIn" | "signOut" | "sync" | "syncStatus" | "deleteAccount"
>;
type AccountMode = "login" | "register" | "delete";

const messages = {
  invalid_credentials: tr(
    "Use 3–30 letters, numbers, dots, dashes or underscores for your username and at least 15 characters for your password.",
    "यूज़रनेम के लिए 3–30 अक्षर, अंक, बिंदु, डैश या अंडरस्कोर और पासवर्ड के लिए कम से कम 15 वर्ण इस्तेमाल करें।",
    "ಬಳಕೆದಾರ ಹೆಸರಿಗೆ 3–30 ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರ, ಅಂಕಿ, ಚುಕ್ಕೆ, ಡ್ಯಾಶ್ ಅಥವಾ ಅಂಡರ್‌ಸ್ಕೋರ್ ಹಾಗೂ ಪಾಸ್‌ವರ್ಡ್‌ಗೆ ಕನಿಷ್ಠ 15 ಅಕ್ಷರ ಬಳಸಿ.",
  ),
  incorrect_credentials: tr(
    "The username or password is incorrect.",
    "यूज़रनेम या पासवर्ड गलत है।",
    "ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ.",
  ),
  username_unavailable: tr(
    "Choose another username.",
    "कोई दूसरा यूज़रनेम चुनें।",
    "ಬೇರೆ ಬಳಕೆದಾರ ಹೆಸರನ್ನು ಆರಿಸಿ.",
  ),
  too_many_attempts: tr(
    "Too many attempts. Try again later.",
    "बहुत ज़्यादा कोशिशें हुईं। थोड़ी देर बाद फिर कोशिश करें।",
    "ಹಲವು ಬಾರಿ ಪ್ರಯತ್ನಿಸಿದ್ದೀರಿ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  ),
  not_configured: tr(
    "Account sync is unavailable in this build.",
    "इस बिल्ड में खाता सिंक उपलब्ध नहीं है।",
    "ಈ ಆವೃತ್ತಿಯಲ್ಲಿ ಖಾತೆ ಸಿಂಕ್ ಲಭ್ಯವಿಲ್ಲ.",
  ),
  unavailable: tr(
    "Couldn’t reach your account. Try again when you’re online.",
    "आपके खाते से संपर्क नहीं हो सका। ऑनलाइन होने पर फिर कोशिश करें।",
    "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಸಂಪರ್ಕಿಸಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಬಂದಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  ),
};

const labels = {
  login: tr("Sign in", "साइन इन करें", "ಸೈನ್ ಇನ್ ಮಾಡಿ"),
  register: tr("Create an account", "खाता बनाएँ", "ಖಾತೆ ತೆರೆಯಿರಿ"),
  delete: tr("Delete account", "खाता मिटाएँ", "ಖಾತೆಯನ್ನು ಅಳಿಸಿ"),
  username: tr("Username", "यूज़रनेम", "ಬಳಕೆದಾರ ಹೆಸರು"),
  password: tr("Password", "पासवर्ड", "ಪಾಸ್‌ವರ್ಡ್"),
  cancel: tr("Cancel", "रद्द करें", "ರದ್ದುಮಾಡಿ"),
};

function errorText(error: unknown, language: Lang) {
  const code =
    error instanceof LearningAccountError ? error.code : "unavailable";
  return (
    Object.hasOwn(messages, code)
      ? messages[code as keyof typeof messages]
      : messages.unavailable
  )[language];
}

export function AccountPanel({
  language,
  accounts,
  welcome = false,
}: {
  language: Lang;
  accounts: Accounts;
  welcome?: boolean;
}) {
  const { account, syncStatus } = accounts;
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [importGuest, setImportGuest] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const status = {
    synced: tr("Progress synced", "प्रगति सिंक हो गई", "ಪ್ರಗತಿ ಸಿಂಕ್ ಆಗಿದೆ"),
    syncing: tr(
      "Syncing progress…",
      "प्रगति सिंक हो रही है…",
      "ಪ್ರಗತಿ ಸಿಂಕ್ ಆಗುತ್ತಿದೆ…",
    ),
    offline: tr(
      "Progress saved on this device. Waiting to sync.",
      "प्रगति इस डिवाइस पर सेव है। सिंक बाकी है।",
      "ಪ್ರಗತಿ ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿದಿದೆ. ಸಿಂಕ್ ಬಾಕಿಯಿದೆ.",
    ),
    expired: tr(
      "Sign in again to resume sync.",
      "सिंक फिर शुरू करने के लिए साइन इन करें।",
      "ಮತ್ತೆ ಸಿಂಕ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
    ),
  }[syncStatus][language];

  function open(next: AccountMode) {
    setUsername(account?.username ?? "");
    setPassword("");
    setImportGuest(false);
    setError("");
    setMode(next);
  }

  function close() {
    if (busy) return;
    setMode(null);
    setPassword("");
    setError("");
  }

  async function submit() {
    if (!mode || busy) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "delete") await accounts.deleteAccount(password);
      else await accounts.signIn(mode, username, password, importGuest);
      setPassword("");
      setMode(null);
    } catch (failure) {
      setError(errorText(failure, language));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await accounts.signOut();
    } catch (failure) {
      setError(errorText(failure, language));
    } finally {
      setBusy(false);
    }
  }

  if (offlineGuestOnly || (welcome && !learningAccountsConfigured)) return null;

  return (
    <>
      <Panel style={{ gap: 10 }}>
        {!welcome && (
          <Eyebrow>{tr("Account", "खाता", "ಖಾತೆ")[language]}</Eyebrow>
        )}
        {account ? (
          <>
            <Text style={styles.username}>{account.username}</Text>
            <Text accessibilityLiveRegion="polite" style={styles.body}>
              {status}
            </Text>
            {syncStatus === "expired" ? (
              <ActionButton
                title={labels.login[language]}
                icon="login"
                variant="primary"
                onPress={() => open("login")}
                disabled={busy}
              />
            ) : (
              <ActionButton
                title={
                  tr("Sync now", "अभी सिंक करें", "ಈಗ ಸಿಂಕ್ ಮಾಡಿ")[language]
                }
                icon="sync"
                onPress={() => void accounts.sync()}
                disabled={busy || syncStatus === "syncing"}
              />
            )}
            <ActionButton
              title={tr("Sign out", "साइन आउट करें", "ಸೈನ್ ಔಟ್ ಮಾಡಿ")[language]}
              icon="logout"
              variant="subtle"
              onPress={() => void signOut()}
              disabled={busy}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => open("delete")}
              disabled={busy}
              style={{ minHeight: 44, justifyContent: "center" }}
            >
              <Text style={styles.error}>{labels.delete[language]}</Text>
            </Pressable>
          </>
        ) : learningAccountsConfigured ? (
          <>
            <Text style={styles.body}>
              {
                tr(
                  "Sign in to keep your progress across devices. You can practice offline.",
                  "डिवाइस बदलने पर भी प्रगति रखने के लिए साइन इन करें। अभ्यास ऑफ़लाइन कर सकते हैं।",
                  "ಬೇರೆ ಸಾಧನದಲ್ಲೂ ಪ್ರಗತಿ ಉಳಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ. ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಬಹುದು.",
                )[language]
              }
            </Text>
            <ActionButton
              title={labels.login[language]}
              icon="login"
              variant="primary"
              onPress={() => open("login")}
            />
            <ActionButton
              title={labels.register[language]}
              icon="account-plus-outline"
              variant="subtle"
              onPress={() => open("register")}
            />
          </>
        ) : (
          <Text style={styles.body}>{messages.not_configured[language]}</Text>
        )}
        {error && !mode ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </Panel>

      {mode && (
        <Modal visible animationType="none" onRequestClose={close}>
          <SafeAreaView style={styles.safe}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.form}
            >
              <Text accessibilityRole="header" style={styles.title}>
                {labels[mode][language]}
              </Text>
              <Text style={styles.body}>{labels.username[language]}</Text>
              <TextInput
                accessibilityLabel={labels.username[language]}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                editable={!busy && mode !== "delete"}
                maxLength={30}
                style={styles.input}
              />
              <Text style={styles.body}>{labels.password[language]}</Text>
              <TextInput
                accessibilityLabel={labels.password[language]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                editable={!busy}
                maxLength={128}
                style={styles.input}
              />
              {mode === "register" && (
                <Text style={styles.body}>
                  {
                    tr(
                      "Use at least 15 characters.",
                      "कम से कम 15 वर्ण इस्तेमाल करें।",
                      "ಕನಿಷ್ಠ 15 ಅಕ್ಷರ ಬಳಸಿ.",
                    )[language]
                  }
                </Text>
              )}
              {mode === "delete" && (
                <Text style={styles.error}>
                  {
                    tr(
                      "This permanently deletes your account and synced learning progress. Enter your password to confirm.",
                      "इससे आपका खाता और सिंक की गई प्रगति हमेशा के लिए मिट जाएगी। पुष्टि करने के लिए पासवर्ड डालें।",
                      "ಇದರಿಂದ ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಸಿಂಕ್ ಮಾಡಿದ ಕಲಿಕೆಯ ಪ್ರಗತಿ ಶಾಶ್ವತವಾಗಿ ಅಳಿಯುತ್ತದೆ. ಖಚಿತಪಡಿಸಲು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.",
                    )[language]
                  }
                </Text>
              )}
              {!account && (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: importGuest }}
                  onPress={() => setImportGuest(!importGuest)}
                  disabled={busy}
                  style={styles.checkbox}
                >
                  <Text style={styles.username}>{importGuest ? "☑" : "☐"}</Text>
                  <Text style={[styles.body, { flex: 1 }]}>
                    {
                      tr(
                        "Include guest progress from this device",
                        "इस डिवाइस की गेस्ट प्रगति शामिल करें",
                        "ಈ ಸಾಧನದ ಅತಿಥಿ ಪ್ರಗತಿಯನ್ನು ಸೇರಿಸಿ",
                      )[language]
                    }
                  </Text>
                </Pressable>
              )}
              {error ? (
                <Text accessibilityLiveRegion="polite" style={styles.error}>
                  {error}
                </Text>
              ) : null}
              <ActionButton
                title={labels[mode][language]}
                onPress={() => void submit()}
                disabled={busy || !username.trim() || !password}
              />
              <ActionButton
                title={labels.cancel[language]}
                variant="subtle"
                onPress={close}
                disabled={busy}
              />
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  body: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  username: { color: palette.ink, fontSize: 17, fontWeight: "800" },
  safe: { flex: 1, backgroundColor: palette.paper },
  form: {
    width: "100%",
    maxWidth: 530,
    alignSelf: "center",
    padding: 22,
    gap: 12,
  },
  title: {
    color: palette.ink,
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 8,
  },
  input: {
    backgroundColor: palette.surface,
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
    minHeight: 48,
    color: palette.ink,
  },
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },
  error: { color: palette.coral, fontSize: 14, lineHeight: 20 },
});
