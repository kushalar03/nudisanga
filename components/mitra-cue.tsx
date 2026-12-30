import { useEffect, useState } from "react";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { GuideAvatar, type GuideMood } from "@/components/guide-avatar";

const moods = {
  ready: {
    surface: "#F1EAFE",
    border: "#E2D4F8",
    icon: "chat-processing-outline",
    ink: "#543A90",
  },
  listening: {
    surface: "#E9F5FF",
    border: "#CFEBF8",
    icon: "microphone-outline",
    ink: "#20678B",
  },
  speaking: {
    surface: "#F1EAFE",
    border: "#E2D4F8",
    icon: "waveform",
    ink: "#543A90",
  },
  success: {
    surface: "#E4F6EB",
    border: "#CCEADA",
    icon: "check-circle-outline",
    ink: "#235F47",
  },
  retry: {
    surface: "#FFF1E5",
    border: "#F5E0C9",
    icon: "refresh",
    ink: "#804626",
  },
} as const;

export function MitraCue({
  name,
  message,
  reduced,
  mood = "ready",
  onPress,
}: {
  name: string;
  message: string;
  reduced: boolean;
  mood?: GuideMood;
  onPress?: () => void;
}) {
  const theme = moods[mood];
  const content = (
    <>
      <View style={styles.badge}>
        <GuideAvatar size={50} reducedMotion={reduced} mood={mood} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.name, { color: theme.ink }]}>{name}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      <Icon
        name={onPress ? "chevron-right" : theme.icon}
        size={21}
        color={theme.ink}
      />
    </>
  );
  const style = [
    styles.cue,
    { backgroundColor: theme.surface, borderColor: theme.border },
  ];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${message}`}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={style} accessibilityLiveRegion="polite">
      {content}
    </View>
  );
}

const sparks = [
  { x: -105, y: -45, color: "#10A48C" },
  { x: -70, y: -83, color: "#9862DF" },
  { x: -20, y: -98, color: "#D88B2A" },
  { x: 43, y: -89, color: "#C55487" },
  { x: 93, y: -58, color: "#885ADA" },
  { x: 108, y: 18, color: "#10A48C" },
  { x: -107, y: 25, color: "#D88B2A" },
  { x: 82, y: 63, color: "#D88B2A" },
  { x: -72, y: 65, color: "#C55487" },
];

export function MitraCelebration({ reduced }: { reduced: boolean }) {
  const [burst] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    burst.setValue(0);
    const motion = Animated.timing(burst, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    motion.start();
    return () => motion.stop();
  }, [burst, reduced]);

  return (
    <View style={styles.celebration} pointerEvents="none" accessible={false}>
      <View style={styles.celebrationOrbit} />
      {!reduced &&
        sparks.map(({ x, y, color }, index) => (
          <Animated.View
            key={color + x}
            style={[
              styles.spark,
              {
                backgroundColor: color,
                borderRadius: index % 2 ? 2 : 6,
                opacity: burst.interpolate({
                  inputRange: [0, 0.15, 0.65, 1],
                  outputRange: [0, 1, 0.9, 0],
                }),
                transform: [
                  {
                    translateX: burst.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, x],
                    }),
                  },
                  {
                    translateY: burst.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, y],
                    }),
                  },
                  {
                    rotate: burst.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "145deg"],
                    }),
                  },
                ],
              },
            ]}
          />
        ))}
      <GuideAvatar size={170} reducedMotion={reduced} mood="success" />
    </View>
  );
}

const styles = StyleSheet.create({
  celebration: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEE4FF",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#DECEF6",
    height: 220,
    overflow: "hidden",
  },
  celebrationOrbit: {
    position: "absolute",
    width: 174,
    height: 174,
    borderRadius: 87,
    backgroundColor: "#FAF6FF",
    borderColor: "#FFFFFF",
    borderWidth: 3,
  },
  spark: {
    position: "absolute",
    width: 9,
    height: 9,
  },
  cue: {
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 22,
    flexDirection: "row",
    gap: 10,
    minHeight: 68,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  pressed: { opacity: 0.82 },
  badge: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  copy: { flex: 1, gap: 2 },
  name: { fontSize: 13, fontWeight: "800" },
  message: {
    color: "#2F2548",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
});
