import { Platform } from "react-native";
import {
  AndroidHaptics,
  NotificationFeedbackType,
  notificationAsync,
  performAndroidHapticsAsync,
  selectionAsync,
} from "expo-haptics";

type Feedback = "selection" | "success" | "retry";

const androidFeedback = {
  selection: AndroidHaptics.Segment_Tick,
  success: AndroidHaptics.Confirm,
  retry: AndroidHaptics.Reject,
};

export function playLearningHaptic(feedback: Feedback) {
  if (Platform.OS === "android") {
    const sdk = Number(Platform.Version);
    const supported = sdk >= (feedback === "selection" ? 34 : 30);
    const effect = supported
      ? androidFeedback[feedback]
      : sdk >= 23
        ? AndroidHaptics.Context_Click
        : AndroidHaptics.Virtual_Key;
    void performAndroidHapticsAsync(effect).catch(() => {});
  } else if (Platform.OS === "ios") {
    const effect =
      feedback === "selection"
        ? selectionAsync()
        : notificationAsync(
            feedback === "success"
              ? NotificationFeedbackType.Success
              : NotificationFeedbackType.Warning,
          );
    void effect.catch(() => {});
  }
}
