import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform, Text, View } from "react-native";
import { AudioModule, setAudioModeAsync } from "expo-audio";
import { MitraSpeech } from "@/components/mitra-speech";
import { MitraCue } from "@/components/mitra-cue";
import {
  ActionButton,
  Eyebrow,
  Panel,
  PhraseText,
  palette,
} from "@/components/orbit-ui";
import { tr, type Lang, type PhraseId } from "@/content/conversations";
import { matchSpokenReply, type SpokenReply } from "@/content/spoken-replies";
import { stopAudioPlayback } from "@/lib/audio-focus";
import { playLearningHaptic } from "@/lib/learning-haptics";
import { kannadaSpeech } from "@/modules/kannada-speech";

export function SampleReply({
  id,
  language,
  disabled,
}: {
  id: PhraseId;
  language: Lang;
  disabled?: boolean;
}) {
  return (
    <Panel style={{ gap: 8 }}>
      <Eyebrow>
        {tr("Try saying", "ऐसे जवाब दें", "ಹೀಗೆ ಹೇಳಿ")[language]}
      </Eyebrow>
      <PhraseText id={id} language={language} />
      <MitraSpeech id={id} language={language} disabled={disabled} />
    </Panel>
  );
}

const maximumRecordingMs = 8_000;
const foregroundTimeoutMs = 2_000;

const messages = {
  permission: tr(
    "Allow microphone access to speak, or choose a reply below.",
    "बोलने के लिए माइक्रोफ़ोन की अनुमति दें, या नीचे जवाब चुनें।",
    "ಮಾತನಾಡಲು ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನೀಡಿ, ಅಥವಾ ಕೆಳಗೆ ಉತ್ತರ ಆರಿಸಿ.",
  ),
  unclear: tr(
    "Mitra couldn’t make out the reply. Try again or choose an answer.",
    "मित्र को जवाब साफ़ सुनाई नहीं दिया। फिर बोलें या जवाब चुनें।",
    "ಮಿತ್ರನಿಗೆ ಉತ್ತರ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಉತ್ತರ ಆರಿಸಿ.",
  ),
  retry: tr(
    "That reply didn’t match this turn. Try saying it another way.",
    "यह जवाब इस बारी से मेल नहीं खाया। किसी और तरह कहकर देखें।",
    "ಆ ಉತ್ತರ ಈ ಸರದಿಗೆ ಹೊಂದಲಿಲ್ಲ. ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಹೇಳಿ.",
  ),
  error: tr(
    "Voice recognition stopped. Try again or choose a reply.",
    "आवाज़ पहचान रुक गई। फिर कोशिश करें या जवाब चुनें।",
    "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ನಿಂತಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಉತ್ತರ ಆರಿಸಿ.",
  ),
};

type Mode =
  | "ready"
  | "starting"
  | "listening"
  | "checking"
  | keyof typeof messages;

async function resetAudioMode() {
  await setAudioModeAsync({
    allowsRecording: false,
    playsInSilentMode: true,
  }).catch(() => {});
}

function waitForAndroidForeground(signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  if (Platform.OS !== "android" || AppState.currentState === "active") {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const complete = (foreground: boolean) => {
      listener.remove();
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      resolve(foreground);
    };
    const abort = () => complete(false);
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") complete(true);
    });
    const timer = setTimeout(abort, foregroundTimeoutMs);
    signal.addEventListener("abort", abort);
  });
}

export function SpokenReplyCard({
  reply,
  language,
  guideName,
  reduced,
  onAccepted,
  onChooseInstead,
  onIncorrect,
}: {
  reply: SpokenReply;
  language: Lang;
  guideName: string;
  reduced: boolean;
  onAccepted: (transcript: string, answer: PhraseId) => void;
  onChooseInstead: () => void;
  onIncorrect: () => void;
}) {
  const [mode, setMode] = useState<Mode>("ready");
  const [heard, setHeard] = useState("");
  const active = useRef<AbortController | null>(null);
  const awaitingPermission = useRef<AbortController | null>(null);
  const finishing = useRef(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearClock = useCallback(() => {
    if (timeout.current !== null) clearTimeout(timeout.current);
    timeout.current = null;
  }, []);

  const cancel = useCallback(() => {
    const attempt = active.current;
    if (!attempt) return;
    attempt.abort();
    active.current = null;
    clearClock();
    if (awaitingPermission.current === attempt) return;
    void kannadaSpeech
      ?.cancelRecording()
      .catch(() => {})
      .then(resetAudioMode);
  }, [clearClock]);

  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      // Android reports its microphone permission dialog as a background activity.
      if (
        state === "background" &&
        active.current &&
        active.current !== awaitingPermission.current
      ) {
        cancel();
        setMode("ready");
      }
    });
    return () => {
      listener.remove();
      cancel();
    };
  }, [cancel]);

  const finish = async (attempt: AbortController) => {
    if (!kannadaSpeech || attempt.signal.aborted || finishing.current) return;
    finishing.current = true;
    clearClock();
    setMode("checking");
    try {
      const result = await kannadaSpeech.finishRecording();
      if (attempt.signal.aborted) return;
      await resetAudioMode();
      if (attempt.signal.aborted) return;
      active.current = null;
      const match = matchSpokenReply(reply, result);
      if (match.status === "accepted") {
        onAccepted(result.text, match.answer);
      } else {
        if (match.status === "retry") onIncorrect();
        setHeard(match.status === "retry" ? result.text : "");
        setMode(match.status);
      }
    } catch {
      if (!attempt.signal.aborted) {
        await resetAudioMode();
        if (attempt.signal.aborted) return;
        active.current = null;
        setMode("error");
      }
    } finally {
      finishing.current = false;
    }
  };

  const start = async () => {
    if (!kannadaSpeech || active.current || finishing.current) return;
    const attempt = new AbortController();
    active.current = attempt;
    if (Platform.OS === "android") awaitingPermission.current = attempt;
    setHeard("");
    setMode("starting");
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (attempt.signal.aborted) return;
      if (!permission.granted) {
        active.current = null;
        setMode("permission");
        return;
      }
      const foreground = await waitForAndroidForeground(attempt.signal);
      if (attempt.signal.aborted) return;
      if (!foreground) {
        active.current = null;
        setMode("error");
        return;
      }
      awaitingPermission.current = null;
      stopAudioPlayback();
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      if (attempt.signal.aborted) return;
      await kannadaSpeech.startRecording();
      if (attempt.signal.aborted) return;
      setMode("listening");
      timeout.current = setTimeout(
        () => void finish(attempt),
        maximumRecordingMs,
      );
    } catch {
      if (!attempt.signal.aborted) {
        if (awaitingPermission.current !== attempt) await resetAudioMode();
        if (attempt.signal.aborted) return;
        active.current = null;
        setMode("error");
      }
    } finally {
      if (awaitingPermission.current === attempt)
        awaitingPermission.current = null;
    }
  };

  const busy =
    mode === "starting" || mode === "listening" || mode === "checking";
  const message =
    mode in messages ? messages[mode as keyof typeof messages] : null;
  const prompt =
    mode === "listening"
      ? tr(
          "I’m listening. Say the reply aloud.",
          "मैं सुन रहा हूँ। जवाब बोलें।",
          "ನಾನು ಕೇಳುತ್ತಿದ್ದೇನೆ. ಉತ್ತರವನ್ನು ಜೋರಾಗಿ ಹೇಳಿ.",
        )
      : mode === "starting"
        ? tr(
            "Opening the microphone…",
            "माइक्रोफ़ोन खुल रहा है…",
            "ಮೈಕ್ರೋಫೋನ್ ತೆರೆಯುತ್ತಿದೆ…",
          )
        : mode === "checking"
          ? tr(
              "Checking your reply on this device…",
              "इस डिवाइस पर जवाब जाँच रहे हैं…",
              "ಈ ಸಾಧನದಲ್ಲಿ ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…",
            )
          : tr(
              "Listen to the example, then say it with me.",
              "उदाहरण सुनें, फिर मेरे साथ बोलें।",
              "ಉದಾಹರಣೆ ಕೇಳಿ, ನಂತರ ನನ್ನ ಜೊತೆ ಹೇಳಿ.",
            );
  return (
    <Panel style={{ gap: 11, backgroundColor: palette.surfaceDeep }}>
      <Eyebrow>
        {tr("Mitra says", "मित्र कहता है", "ಮಿತ್ರ ಹೇಳುತ್ತದೆ")[language]}
      </Eyebrow>
      <PhraseText id={reply.question} language={language} />
      <MitraSpeech id={reply.question} language={language} disabled={busy} />
      <SampleReply id={reply.answer} language={language} disabled={busy} />
      <MitraCue
        name={guideName}
        message={(message ?? prompt)[language]}
        mood={busy ? "listening" : message ? "retry" : "ready"}
        reduced={reduced}
      />
      {heard ? (
        <View style={{ gap: 3 }} accessibilityLiveRegion="polite">
          <Eyebrow>
            {tr("Mitra heard", "मित्र ने सुना", "ಮಿತ್ರ ಕೇಳಿದ್ದು")[language]}
          </Eyebrow>
          <Text style={{ color: palette.ink, fontSize: 17 }}>{heard}</Text>
        </View>
      ) : null}
      {mode === "listening" ? (
        <ActionButton
          title={tr("Finish reply", "जवाब पूरा करें", "ಉತ್ತರ ಮುಗಿಸಿ")[language]}
          icon="stop"
          variant="primary"
          onPress={() => {
            if (active.current) {
              playLearningHaptic("selection");
              void finish(active.current);
            }
          }}
        />
      ) : busy ? null : (
        <ActionButton
          title={
            tr(
              "Reply in Kannada",
              "कन्नड़ में जवाब दें",
              "ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ",
            )[language]
          }
          icon="microphone-outline"
          variant="primary"
          onPress={() => {
            playLearningHaptic("selection");
            void start();
          }}
        />
      )}
      <ActionButton
        title={
          tr("Choose a reply instead", "जवाब चुनें", "ಉತ್ತರ ಆಯ್ಕೆಮಾಡಿ")[
            language
          ]
        }
        icon="format-list-bulleted"
        variant="subtle"
        onPress={onChooseInstead}
      />
    </Panel>
  );
}
