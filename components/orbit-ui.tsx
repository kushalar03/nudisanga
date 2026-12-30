import React, { useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useReducedMotion } from "react-native-reanimated";
import { GlassFinish } from "@/components/glass-finish";
import { landingColors } from "@/constants/landing-colors";

import {
  languageNames,
  phrases,
  type Lang,
  type PhraseId,
} from "@/content/conversations";

export const palette = {
  ink: landingColors.ink,
  text: landingColors.ink,
  accent: landingColors.violet,
  muted: landingColors.muted,
  paper: landingColors.paper,
  line: landingColors.line,
  white: landingColors.white,
  surface: landingColors.white,
  surfaceRaised: landingColors.white,
  onAccent: landingColors.white,
  surfaceDeep: "#EEE6FC",
  warm: "#EEE6FC",
  coral: "#A34D38",
};

export type { Lang } from "@/content/conversations";
export type TabKey = "learn" | "path" | "practice" | "phrases" | "you";

export function Eyebrow({
  children,
  color,
  style,
}: {
  children: React.ReactNode;
  color?: string;
  style?: TextStyle;
}) {
  return (
    <Text
      style={[
        {
          color: color ?? palette.accent,
          fontSize: 11,
          fontWeight: "800",
          letterSpacing: 1.3,
          textTransform: "uppercase",
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function PageTitle({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={{ marginBottom: 4 }}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Text
        accessibilityRole="header"
        style={{
          color: palette.text,
          fontSize: 37,
          fontWeight: "800",
          letterSpacing: -1.25,
          marginTop: eyebrow ? 8 : 0,
        }}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={{
            color: palette.muted,
            fontSize: 15,
            lineHeight: 22,
            marginTop: 6,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function Panel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: palette.surface,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: palette.line,
          padding: 17,
          shadowColor: palette.accent,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.08,
          shadowRadius: 15,
          elevation: 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Pill({
  children,
  style,
  color,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  color?: string;
}) {
  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          borderRadius: 99,
          paddingHorizontal: 10,
          paddingVertical: 6,
          backgroundColor: `${color ?? palette.accent}18`,
          borderWidth: 1,
          borderColor: `${color ?? palette.accent}44`,
        },
        style,
      ]}
    >
      <Text
        style={{
          color: color ?? palette.accent,
          fontSize: 9,
          fontWeight: "900",
          letterSpacing: 0.8,
        }}
      >
        {children}
      </Text>
    </View>
  );
}

export function ActionButton({
  title,
  onPress,
  icon = "arrow-right",
  variant = "warm",
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: string;
  variant?: "warm" | "primary" | "subtle";
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const reduced = useReducedMotion();
  const [press] = useState(() => new Animated.Value(0));
  const primary = variant === "primary";
  const radius = style?.borderRadius ?? (primary ? 22 : 17);
  const respond = (down: boolean) => {
    if (reduced) return;
    Animated.spring(press, {
      toValue: down ? 1 : 0,
      stiffness: down ? 380 : 280,
      damping: down ? 26 : 19,
      mass: 0.65,
      isInteraction: false,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  const colors =
    variant === "warm"
      ? { bg: palette.warm, fg: palette.ink }
      : variant === "primary"
        ? { bg: palette.accent, fg: palette.onAccent }
        : { bg: palette.surfaceRaised, fg: palette.text };
  return (
    <Animated.View
      style={
        !reduced && {
          transform: [
            { perspective: 720 },
            {
              translateY: press.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 2],
              }),
            },
            {
              scale: press.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.975],
              }),
            },
            {
              rotateX: press.interpolate({
                inputRange: [0, 1],
                outputRange: ["0deg", primary ? "-5deg" : "0deg"],
              }),
            },
          ],
        }
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => respond(true)}
        onPressOut={() => respond(false)}
        style={({ pressed }) => [
          {
            minHeight: 54,
            borderRadius: radius,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: colors.bg,
            shadowColor: palette.accent,
            shadowOffset: { width: 0, height: pressed ? 2 : primary ? 7 : 5 },
            shadowOpacity: pressed ? 0.08 : primary ? 0.25 : 0.14,
            shadowRadius: pressed ? 4 : 9,
            elevation: pressed ? 2 : 4,
            opacity: disabled ? 0.55 : pressed ? 0.94 : 1,
          },
          style,
        ]}
      >
        {primary && (
          <GlassFinish
            tone="violet"
            radius={radius}
            reflection={reduced ? undefined : press}
          />
        )}
        <Text
          style={{
            color: colors.fg,
            flexShrink: 1,
            marginRight: 8,
            fontSize: 15,
            fontWeight: "800",
            letterSpacing: 0.1,
          }}
        >
          {title}
        </Text>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor:
              variant === "warm"
                ? "rgba(33,49,76,0.08)"
                : primary
                  ? "#2A155B66"
                  : "rgba(255,255,255,0.22)",
            borderWidth: primary ? 1 : 0,
            borderColor: "#FFFFFF45",
          }}
        >
          <MaterialCommunityIcons
            name={icon as never}
            size={19}
            color={colors.fg}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function ProgressBar({
  value,
  color,
}: {
  value: number;
  color?: string;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.max(0, Math.min(100, value)),
      }}
      style={{
        height: 7,
        borderRadius: 99,
        backgroundColor: palette.surfaceDeep,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: "100%",
          width: `${Math.max(0, Math.min(100, value))}%`,
          borderRadius: 99,
          backgroundColor: color ?? palette.warm,
        }}
      />
    </View>
  );
}

export function Metric({
  value,
  label,
  accent,
}: {
  value: string;
  label: string;
  accent?: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        padding: 13,
        borderRadius: 18,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.line,
        shadowColor: palette.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <Text
        style={{
          color: accent ?? palette.warm,
          fontSize: 20,
          fontWeight: "900",
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          color: palette.muted,
          fontSize: 9,
          fontWeight: "800",
          letterSpacing: 0.5,
          marginTop: 3,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export type { Localized } from "@/content/conversations";

export function LanguagePicker({
  value,
  onChange,
}: {
  value: Lang;
  onChange: (value: Lang) => void;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 4,
        padding: 4,
        backgroundColor: palette.surfaceDeep,
        borderRadius: 17,
      }}
    >
      {(["en", "hi", "kn"] as const).map((item) => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          onPress={() => onChange(item)}
          style={{
            flex: 1,
            minHeight: 44,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 13,
            backgroundColor: item === value ? palette.accent : "transparent",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: item === value ? palette.onAccent : palette.ink,
            }}
          >
            {languageNames[item]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function PhraseText({ id, language }: { id: PhraseId; language: Lang }) {
  const phrase = phrases[id];
  const meanings =
    language === "hi" ? [phrase.hi, phrase.en] : [phrase.en, phrase.hi];
  return (
    <View style={{ gap: 5 }}>
      <Text style={{ color: palette.ink, fontSize: 25, fontWeight: "700" }}>
        {phrase.kn}
      </Text>
      <Text style={{ color: palette.accent, fontSize: 14 }}>
        {phrase.latin}
      </Text>
      {meanings.map((meaning) => (
        <Text key={meaning} style={{ color: palette.muted, fontSize: 15 }}>
          {meaning}
        </Text>
      ))}
    </View>
  );
}
