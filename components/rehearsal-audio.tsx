import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform, Text, View } from "react-native";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
} from "expo-audio";
import {
  deleteRehearsalRecording,
  newRehearsalRecording,
} from "@/lib/rehearsal-recordings";
import { MitraSpeech } from "@/components/mitra-speech";
import { MitraCue } from "@/components/mitra-cue";
import { playLearningHaptic } from "@/lib/learning-haptics";
import {
  claimAudioPlayback,
  releaseAudioPlayback,
  stopAudioPlayback,
} from "@/lib/audio-focus";
import { ActionButton, palette } from "@/components/orbit-ui";
import {
  tr,
  type Lang,
  type Localized,
  type PhraseId,
} from "@/content/conversations";

export function RehearsalAudio({
  language,
  id,
  guideName,
  reduced,
}: {
  language: Lang;
  id: PhraseId;
  guideName: string;
  reduced: boolean;
}) {
  if (Platform.OS === "web") {
    return (
      <View style={{ gap: 10 }}>
        <MitraSpeech id={id} language={language} />
        <Text style={{ color: palette.muted }}>
          {
            tr(
              "Read the line aloud. Recording is available in the mobile app.",
              "वाक्य ज़ोर से पढ़ें। रिकॉर्डिंग मोबाइल ऐप में है।",
              "ಸಾಲನ್ನು ಜೋರಾಗಿ ಓದಿ. ಧ್ವನಿಮುದ್ರಣ ಮೊಬೈಲ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಲಭ್ಯ.",
            )[language]
          }
        </Text>
      </View>
    );
  }
  return (
    <NativeRecorder
      language={language}
      id={id}
      guideName={guideName}
      reduced={reduced}
    />
  );
}

function NativeRecorder({
  language,
  id,
  guideName,
  reduced,
}: {
  language: Lang;
  id: PhraseId;
  guideName: string;
  reduced: boolean;
}) {
  const mounted = useRef(true);
  const busy = useRef(false);
  const player = useAudioPlayer(null);
  const playback = useAudioPlayerStatus(player);
  const [recording, setRecording] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const stopClip = useCallback(() => {
    if (mounted.current) player.pause();
  }, [player]);
  const ownedFile = useRef<string | null>(null);
  const [clip, setClip] = useState<string | null>(null);
  const [message, setMessage] = useState<Localized | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY, (status) => {
    if (!mounted.current || !status.isFinished) return;
    setRecording(false);
    const file = ownedFile.current;
    if (file && status.url?.endsWith("/" + file.split("/").pop())) {
      setClip(file);
      player.replace(file);
    }
  });

  const discard = useCallback(() => {
    const file = ownedFile.current;
    ownedFile.current = null;
    void deleteRehearsalRecording(file);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "background" || !ownedFile.current) return;
      stopClip();
      releaseAudioPlayback(stopClip);
      discard();
      setClip(null);
      setRecording(false);
      if (recorder.isRecording) void recorder.stop().catch(() => {});
    });
    return () => {
      mounted.current = false;
      releaseAudioPlayback(stopClip);
      subscription.remove();
      discard();
    };
  }, [discard, recorder, stopClip]);

  const toggleRecording = async () => {
    if (busy.current) return;
    playLearningHaptic("selection");
    busy.current = true;
    setMessage(null);
    try {
      if (recorder.isRecording) {
        await recorder.stop();
        return;
      }

      setPreparing(true);
      stopAudioPlayback();
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!mounted.current) return;
      if (!permission.granted) {
        setMessage(
          tr(
            "Microphone permission is needed to record.",
            "रिकॉर्डिंग के लिए माइक्रोफ़ोन की अनुमति दें।",
            "ಧ್ವನಿಮುದ್ರಣಕ್ಕೆ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಬೇಕು.",
          ),
        );
        return;
      }

      player.pause();
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      if (!mounted.current) return;
      if (AppState.currentState !== "active") return;
      discard();
      setClip(null);
      const { name, uri: file } = newRehearsalRecording(
        RecordingPresets.HIGH_QUALITY.extension,
      );
      if (!file) throw new Error("Audio cache is unavailable");
      ownedFile.current = file;
      try {
        await recorder.prepareToRecordAsync({
          ...RecordingPresets.HIGH_QUALITY,
          fileName: name,
          directory: "cache",
        });
        if (!mounted.current || ownedFile.current !== file) {
          void deleteRehearsalRecording(file);
          return;
        }
      } catch (error) {
        if (ownedFile.current === file) discard();
        void deleteRehearsalRecording(file);
        throw error;
      }
      recorder.record({ forDuration: 15 });
      setRecording(true);
    } catch {
      if (mounted.current) {
        discard();
        setRecording(false);
        setMessage(
          tr(
            "Recording was interrupted. Try again.",
            "रिकॉर्डिंग रुक गई। फिर से कोशिश करें।",
            "ಧ್ವನಿಮುದ್ರಣ ನಿಂತಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
          ),
        );
      }
    } finally {
      busy.current = false;
      if (mounted.current) setPreparing(false);
    }
  };

  const playClip = async () => {
    if (busy.current || recorder.isRecording) return;
    playLearningHaptic("selection");
    if (playback.playing) {
      stopClip();
      releaseAudioPlayback(stopClip);
      return;
    }
    const ownsPlayback = claimAudioPlayback(stopClip);
    try {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
      if (!mounted.current || !ownsPlayback() || recorder.isRecording) return;
      await player.seekTo(0);
      if (mounted.current && ownsPlayback() && !recorder.isRecording)
        player.play();
    } catch {
      if (mounted.current)
        setMessage(
          tr(
            "Couldn’t play this clip.",
            "रिकॉर्डिंग नहीं चल सकी।",
            "ಧ್ವನಿ ತುಣುಕನ್ನು ಪ್ಲೇ ಮಾಡಲಾಗಲಿಲ್ಲ.",
          ),
        );
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <MitraSpeech
        id={id}
        language={language}
        disabled={preparing || recording}
      />
      {(recording || playback.playing || clip) && (
        <MitraCue
          name={guideName}
          reduced={reduced}
          mood={
            recording ? "listening" : playback.playing ? "speaking" : "ready"
          }
          message={
            (recording
              ? tr(
                  "I’m listening. Take your time.",
                  "मैं सुन रहा हूँ। आराम से बोलें।",
                  "ನಾನು ಕೇಳುತ್ತಿದ್ದೇನೆ. ನಿಧಾನವಾಗಿ ಹೇಳಿ.",
                )
              : playback.playing
                ? tr(
                    "Listen back to your line.",
                    "अपना वाक्य फिर सुनें।",
                    "ನಿಮ್ಮ ಮಾತನ್ನು ಮತ್ತೆ ಕೇಳಿ.",
                  )
                : tr(
                    "Your recording is ready to play.",
                    "आपकी रिकॉर्डिंग सुनने के लिए तैयार है।",
                    "ನಿಮ್ಮ ಧ್ವನಿಮುದ್ರಣ ಕೇಳಲು ಸಿದ್ಧವಾಗಿದೆ.",
                  ))[language]
          }
        />
      )}
      <ActionButton
        title={
          (recording
            ? tr("Stop recording", "रिकॉर्डिंग रोकें", "ಧ್ವನಿಮುದ್ರಣ ನಿಲ್ಲಿಸಿ")
            : tr(
                "Record your voice",
                "अपनी आवाज़ रिकॉर्ड करें",
                "ನಿಮ್ಮ ಧ್ವನಿ ದಾಖಲಿಸಿ",
              ))[language]
        }
        icon={recording ? "stop" : "microphone-outline"}
        variant="primary"
        onPress={() => void toggleRecording()}
      />
      {clip && !recording && (
        <ActionButton
          title={
            (playback.playing
              ? tr("Pause", "रोकें", "ವಿರಾಮ")
              : tr(
                  "Play your recording",
                  "अपनी रिकॉर्डिंग सुनें",
                  "ನಿಮ್ಮ ಧ್ವನಿ ಕೇಳಿ",
                ))[language]
          }
          icon={playback.playing ? "pause" : "play"}
          variant="subtle"
          onPress={() => void playClip()}
        />
      )}
      <Text accessibilityLiveRegion="polite" style={{ color: palette.muted }}>
        {
          (message ??
            tr(
              "Up to 15 seconds. Your recording stays on this device.",
              "15 सेकंड तक। रिकॉर्डिंग इसी डिवाइस पर रहती है।",
              "15 ಸೆಕೆಂಡುಗಳವರೆಗೆ. ಧ್ವನಿ ಈ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತದೆ.",
            ))[language]
        }
      </Text>
    </View>
  );
}
