import { useEffect, useState } from "react";
import { Animated, Platform, StyleSheet } from "react-native";
import { Image } from "expo-image";

export function GuideAvatar({
  size = 176,
  reducedMotion = true,
  celebrating = false,
}: {
  size?: number;
  reducedMotion?: boolean;
  celebrating?: boolean;
}) {
  const [lift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!celebrating || reducedMotion) return;
    const useNativeDriver = Platform.OS !== "web";
    const bounce = Animated.sequence([
      Animated.timing(lift, { toValue: 1, duration: 150, useNativeDriver }),
      Animated.spring(lift, {
        toValue: 0,
        damping: 12,
        stiffness: 190,
        useNativeDriver,
      }),
    ]);
    bounce.start();
    return () => bounce.stop();
  }, [lift, celebrating, reducedMotion]);

  return (
    <Animated.View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[
        { width: size, height: size },
        celebrating &&
          !reducedMotion && {
            transform: [
              {
                translateY: lift.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -13],
                }),
              },
              {
                rotate: lift.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", "-8deg"],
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
