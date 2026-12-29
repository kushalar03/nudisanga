import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

export type KannadaTranscript = {
  text: string;
  confidence: number;
};

type KannadaSpeechModule = {
  isAvailable(): boolean;
  startRecording(): Promise<void>;
  finishRecording(): Promise<KannadaTranscript>;
  cancelRecording(): Promise<void>;
};

export const kannadaSpeech =
  Platform.OS === "ios" || Platform.OS === "android"
    ? requireOptionalNativeModule<KannadaSpeechModule>("KannadaSpeech")
    : null;
