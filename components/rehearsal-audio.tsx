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
import { MitraSpeech } from "@/components/mitra-speech";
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
}: {
  language: Lang;
  id: PhraseId;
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
  return <NativeRecorder language={language} id={id} />;
}

function NativeRecorder({ language, id }: { language: Lang; id: PhraseId }) {
  const mounted = useRef(true);
  const busy = useRef(false);
  const player = useAudioPlayer(null);
  const playback = useAudioPlayerStatus(player);
  const [recording, setRecording] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const stopClip = useCallback(() => {
    if (mounted.current) player.pause();
  }, [player]);
  const [clip, setClip] = useState<string | null>(null);
  const [message, setMessage] = useState<Localized | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY, (status) => {
    if (!mounted.current || !status.isFinished) return;
    setRecording(false);
    if (status.url) {
      setClip(status.url);
      player.replace(status.url);
    }
  });

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") return;
      stopClip();
      releaseAudioPlayback(stopClip);
      if (recorder.isRecording) void recorder.stop().catch(() => {});
    });
    return () => {
      mounted.current = false;
      releaseAudioPlayback(stopClip);
      subscription.remove();
    };
  }, [recorder, stopClip]);

  const toggleRecording = async () => {
    if (busy.current) return;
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
      await recorder.prepareToRecordAsync();
      if (!mounted.current || AppState.currentState !== "active") return;
      setClip(null);
      recorder.record({ forDuration: 15 });
      setRecording(true);
    } catch {
      if (mounted.current) {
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
