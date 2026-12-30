import { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { useReducedMotion } from "react-native-reanimated";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { GuideAvatar } from "@/components/guide-avatar";
import { palette } from "@/components/orbit-ui";
import { tr, type Lang, type PhraseId } from "@/content/conversations";
import { referenceAudio } from "@/content/reference-audio";
import { phrasebookAudio } from "@/content/phrasebook-audio";
import { claimAudioPlayback, releaseAudioPlayback } from "@/lib/audio-focus";
import { playLearningHaptic } from "@/lib/learning-haptics";

const speeds = [
  { rate: 1, label: tr("Listen", "सुनें", "ಕೇಳಿ") },
  { rate: 0.75, label: tr("Slow", "धीरे सुनें", "ನಿಧಾನವಾಗಿ ಕೇಳಿ") },
] as const;

export function MitraSpeech({
  id,
  language,
  disabled = false,
}: {
  id: PhraseId;
  language: Lang;
  disabled?: boolean;
}) {
  const source = referenceAudio[id] ?? phrasebookAudio[id];
  if (!source) return null;
  return (
    <ReferencePlayer
      key={id}
      source={source}
      language={language}
      disabled={disabled}
    />
  );
}

function ReferencePlayer({
  source,
  language,
  disabled,
}: {
  source: number;
  language: Lang;
  disabled: boolean;
}) {
  const player = useAudioPlayer(source, { updateInterval: 100 });
  const reduced = useReducedMotion();
  const status = useAudioPlayerStatus(player);
  const [rate, setRate] = useState(1);
  const [failed, setFailed] = useState(false);
  const mounted = useRef(false);
  const stop = useCallback(() => {
    if (mounted.current) player.pause();
  }, [player]);

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") return;
      stop();
      releaseAudioPlayback(stop);
    });
    return () => {
      mounted.current = false;
      releaseAudioPlayback(stop);
      subscription.remove();
    };
  }, [stop]);

  useEffect(() => {
    if (!disabled) return;
    stop();
    releaseAudioPlayback(stop);
  }, [disabled, stop]);

  const play = async (speed: number) => {
    if (disabled || !status.isLoaded) return;
    playLearningHaptic("selection");
    if (status.playing && rate === speed) {
      stop();
      releaseAudioPlayback(stop);
      return;
    }

    setFailed(false);
    const ownsPlayback = claimAudioPlayback(stop);
    try {
      if (Platform.OS !== "web") {
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
        });
        if (!mounted.current || !ownsPlayback()) return;
      }
      player.shouldCorrectPitch = true;
      player.setPlaybackRate(speed, "high");
      await player.seekTo(0);
      if (!mounted.current || !ownsPlayback()) return;
      setRate(speed);
      player.play();
    } catch {
      if (mounted.current && ownsPlayback()) setFailed(true);
    }
  };

  return (
    <View style={{ gap: 6 }}>
      <View style={styles.row}>
        <GuideAvatar
          size={38}
          reducedMotion={reduced}
          mood={status.playing ? "speaking" : "ready"}
        />
        {speeds.map((speed) => {
          const active = status.playing && rate === speed.rate;
          const label = active
            ? tr("Pause", "रोकें", "ವಿರಾಮ")[language]
            : speed.label[language];
          return (
            <Pressable
              key={speed.rate}
              accessibilityRole="button"
              accessibilityLabel={
                active
                  ? label
                  : (speed.rate === 1
                      ? tr(
                          "Play Kannada at normal speed",
                          "कन्नड़ सामान्य गति से सुनें",
                          "ಕನ್ನಡವನ್ನು ಸಾಮಾನ್ಯ ವೇಗದಲ್ಲಿ ಕೇಳಿ",
                        )
                      : tr(
                          "Play Kannada slowly",
                          "कन्नड़ धीरे सुनें",
                          "ಕನ್ನಡವನ್ನು ನಿಧಾನವಾಗಿ ಕೇಳಿ",
                        ))[language]
              }
              disabled={disabled || !status.isLoaded}
              onPress={() => void play(speed.rate)}
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: active
                    ? palette.accent
                    : palette.surfaceDeep,
                  opacity:
                    disabled || !status.isLoaded ? 0.55 : pressed ? 0.75 : 1,
                },
              ]}
            >
              <Icon
                name={
                  active ? "pause" : speed.rate === 1 ? "volume-high" : "turtle"
                }
                size={17}
                color={active ? palette.onAccent : palette.accent}
              />
              <Text
                style={{
                  color: active ? palette.onAccent : palette.accent,
                  fontSize: 13,
                  fontWeight: "800",
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {failed && (
        <Text accessibilityLiveRegion="polite" style={{ color: palette.muted }}>
          {
            tr(
              "Playback was interrupted. Tap to replay.",
              "आवाज़ रुक गई। फिर से सुनने के लिए टैप करें।",
              "ಧ್ವನಿ ನಿಂತಿತು. ಮತ್ತೆ ಕೇಳಲು ಒತ್ತಿ.",
            )[language]
          }
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7 },
  button: {
    minHeight: 44,
    paddingHorizontal: 10,
    gap: 6,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
  },
});
