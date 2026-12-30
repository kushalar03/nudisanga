import { useEffect, useState } from "react";
import { Animated, Easing, Platform, StyleSheet } from "react-native";
import { Image } from "expo-image";

export type GuideMood =
  | "ready"
  | "listening"
  | "speaking"
  | "success"
  | "retry";

const useNativeDriver = Platform.OS !== "web";

export function GuideAvatar({
  size = 176,
  reducedMotion = true,
  celebrating = false,
  mood = "ready",
}: {
  size?: number;
  reducedMotion?: boolean;
  celebrating?: boolean;
  mood?: GuideMood;
}) {
  const [lift] = useState(() => new Animated.Value(0));
  const state = celebrating ? "success" : mood;
  const live = state === "listening" || state === "speaking";

  useEffect(() => {
    lift.setValue(0);
    if (reducedMotion || state === "ready") return;
    const up = Animated.timing(lift, {
      toValue: 1,
      duration: live ? 440 : 155,
      easing: Easing.out(Easing.cubic),
      useNativeDriver,
      isInteraction: false,
    });
    const down = Animated.spring(lift, {
      toValue: 0,
      damping: state === "success" ? 9 : 17,
      stiffness: 185,
      useNativeDriver,
      isInteraction: false,
    });
    const sequence = Animated.sequence([up, down]);
    const motion = live ? Animated.loop(sequence) : sequence;
    motion.start();
    return () => motion.stop();
  }, [lift, live, reducedMotion, state]);

  const distance = Math.min(state === "success" ? 18 : 7, size * 0.19);

  return (
    <Animated.View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[
        { width: size, height: size },
        !reducedMotion && {
          transform: [
            {
              translateY: lift.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -distance],
              }),
            },
            {
              rotate: lift.interpolate({
                inputRange: [0, 1],
                outputRange: ["0deg", state === "retry" ? "7deg" : "-8deg"],
              }),
            },
            {
              scale: lift.interpolate({
                inputRange: [0, 1],
                outputRange: [1, state === "success" ? 1.1 : 1.035],
              }),
            },
          ],
        },
      ]}
    >
      <Image
        source={require("@/assets/images/mitra-violet.png")}
        contentFit="contain"
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}
