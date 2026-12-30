import { useId } from "react";
import { Animated, StyleSheet, View, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

export function GlassFinish({
  tone,
  radius,
  reflection,
}: {
  tone: "violet" | "frost";
  radius: NonNullable<ViewStyle["borderRadius"]>;
  reflection?: Animated.Value;
}) {
  const violet = tone === "violet";
  const id = `nudi-glass-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: radius, overflow: "hidden" },
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 72"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id={`${id}-face`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop
              offset={0}
              stopColor={violet ? "#6744B6" : "#FFFFFF"}
              stopOpacity={violet ? 1 : 0.92}
            />
            <Stop
              offset={0.54}
              stopColor={violet ? "#493093" : "#FBF8FF"}
              stopOpacity={violet ? 1 : 0.5}
            />
            <Stop
              offset={1}
              stopColor={violet ? "#5535A5" : "#E9DDFD"}
              stopOpacity={violet ? 1 : 0.7}
            />
          </LinearGradient>
          <LinearGradient
            id={`${id}-fold`}
            x1="0%"
            y1="12%"
            x2="100%"
            y2="100%"
          >
            <Stop offset={0} stopColor="#FFFFFF" stopOpacity={0.12} />
            <Stop
              offset={0.48}
              stopColor={violet ? "#DFBEFF" : "#BA9BEA"}
              stopOpacity={violet ? 0.7 : 0.18}
            />
            <Stop
              offset={0.68}
              stopColor="#FFFFFF"
              stopOpacity={violet ? 0.34 : 0.8}
            />
            <Stop
              offset={1}
              stopColor={violet ? "#AC85F3" : "#BA9BEA"}
              stopOpacity={0.18}
            />
          </LinearGradient>
          <LinearGradient id={`${id}-rim`} x1="0%" y1="0%" x2="90%" y2="100%">
            <Stop offset={0} stopColor="#FFFFFF" stopOpacity={0.8} />
            <Stop offset={0.48} stopColor="#FFFFFF" stopOpacity={0.14} />
            <Stop
              offset={1}
              stopColor={violet ? "#D6B6FF" : "#A882E0"}
              stopOpacity={violet ? 0.52 : 0.32}
            />
          </LinearGradient>
        </Defs>
        <Rect width={400} height={72} fill={`url(#${id}-face)`} />
        {violet && (
          <>
            <Path
              d="M239 73 C293 63 287 28 323 13 C351 2 379 23 403 -4 L423 11 C389 46 365 23 340 34 C314 45 322 68 280 78 Z"
              fill={`url(#${id}-fold)`}
            />
            <Path
              d="M264 73 C303 58 306 24 335 18 C357 12 380 27 403 1"
              stroke="#F1DAFF"
              strokeOpacity={0.44}
              strokeWidth={1.15}
              fill="none"
            />
          </>
        )}
        <Path
          d="M0 14 C85 5 170 4 248 6 C305 8 353 5 400 0 M0 70 C125 63 234 65 329 66 C361 66 381 62 400 57"
          stroke={`url(#${id}-rim)`}
          strokeWidth={1}
          fill="none"
        />
      </Svg>
      {reflection && (
        <Animated.View
          style={[
            styles.reflection,
            {
              opacity: reflection.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.18],
              }),
              transform: [
                {
                  translateX: reflection.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -68],
                  }),
                },
                { skewX: "-28deg" },
              ],
            },
          ]}
        />
      )}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: radius,
            borderWidth: 1,
            borderColor: violet ? "#D2B3FF8F" : "#FFFFFFDD",
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  reflection: {
    position: "absolute",
    top: -12,
    bottom: -12,
    right: 28,
    width: 48,
    backgroundColor: "#EEDAFF",
  },
});
