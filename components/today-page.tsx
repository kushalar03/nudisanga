import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { landingColors } from "@/constants/landing-colors";
import { GuideAvatar } from "@/components/guide-avatar";
import { ActionButton, PhraseText, ProgressBar } from "@/components/orbit-ui";
import { lessons, tr, type Lang, type Lesson } from "@/content/conversations";
import { dayKey, type LearningProgress } from "@/lib/learning-progress";

const native = Platform.OS !== "web";

export function MitraStage({
  language,
  reduced,
  chapter,
  guideName,
  scroll,
  onMove,
  onCoach,
}: {
  language: Lang;
  reduced: boolean;
  chapter?: Lesson;
  guideName?: string;
  scroll?: Animated.Value;
  onMove?: (offset: number) => void;
  onCoach?: () => void;
}) {
  const [arrival] = useState(() => new Animated.Value(1));
  const [drag] = useState(() => new Animated.Value(0));
  const lastSwipe = useRef(0);

  useEffect(() => {
    arrival.setValue(reduced ? 1 : 0);
    if (reduced) return;
    const animation = Animated.spring(arrival, {
      toValue: 1,
      damping: 19,
      stiffness: 135,
      mass: 0.85,
      useNativeDriver: native,
    });
    animation.start();
    return () => animation.stop();
  }, [arrival, chapter?.id, reduced]);

  const swipe = useMemo(() => {
    const settle = () => {
      if (reduced) return;
      Animated.spring(drag, {
        toValue: 0,
        stiffness: 215,
        damping: 23,
        useNativeDriver: native,
      }).start();
    };
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Boolean(onMove) &&
        Math.abs(gesture.dx) > 17 &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.6,
      onPanResponderMove: (_, gesture) => {
        if (!reduced)
          drag.setValue(Math.max(-35, Math.min(35, gesture.dx / 4)));
      },
      onPanResponderRelease: (_, gesture) => {
        lastSwipe.current = Date.now();
        settle();
        if (Math.abs(gesture.dx) > 42) onMove?.(gesture.dx < 0 ? 1 : -1);
      },
      onPanResponderTerminate: settle,
    });
  }, [drag, onMove, reduced]);

  const depth = (amount: number) =>
    reduced || !scroll
      ? 0
      : scroll.interpolate({
          inputRange: [0, 280],
          outputRange: [0, amount],
          extrapolate: "clamp",
        });

  return (
    <View
      {...swipe.panHandlers}
      style={[styles.stage, !onCoach && styles.welcomeStage]}
    >
      <View
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.View
          style={[styles.halo, { transform: [{ translateY: depth(35) }] }]}
        />
        <Animated.View
          style={[
            styles.ring,
            { transform: [{ translateY: depth(22) }, { rotate: "-23deg" }] },
          ]}
        />
        <Text allowFontScaling={false} style={styles.glyph}>
          ಕ
        </Text>
        <View style={styles.plinth} />
        <View style={styles.plinthTop} />
        <Animated.View
          style={[
            styles.character,
            !reduced && {
              transform: [
                { perspective: 700 },
                { translateY: depth(-19) },
                { translateX: drag },
                {
                  rotateY: arrival.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["-18deg", "0deg"],
                  }),
                },
                {
                  scale: arrival.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <GuideAvatar size={208} reducedMotion={reduced} />
        </Animated.View>
      </View>
      {onCoach ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            tr(
              "Open conversation coach",
              "बातचीत का साथी खोलें",
              "ಮಾತಿನ ಸಂಗಾತಿಯನ್ನು ತೆರೆಯಿರಿ",
            )[language]
          }
          onPress={() => {
            if (Date.now() - lastSwipe.current > 250) onCoach();
          }}
          style={({ pressed }) => [
            styles.coachTarget,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.coachChip}>
            <Icon
              name="message-text-outline"
              size={16}
              color={landingColors.violet}
            />
            <Text numberOfLines={1} style={styles.coachName}>
              {guideName}
            </Text>
            <Icon
              name="arrow-top-right"
              size={15}
              color={landingColors.violet}
            />
          </View>
        </Pressable>
      ) : (
        <View style={styles.greeting}>
          <Text style={styles.greetingText}>ನಮಸ್ಕಾರ</Text>
        </View>
      )}
      {onMove && (
        <View pointerEvents="box-none" style={styles.controls}>
          {([-1, 1] as const).map((offset) => (
            <Pressable
              key={offset}
              accessibilityRole="button"
              accessibilityLabel={
                (offset < 0
                  ? tr(
                      "Previous conversation",
                      "पिछली बातचीत",
                      "ಹಿಂದಿನ ಸಂಭಾಷಣೆ",
                    )
                  : tr("Next conversation", "अगली बातचीत", "ಮುಂದಿನ ಸಂಭಾಷಣೆ"))[
                  language
                ]
              }
              onPress={() => onMove(offset)}
              style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            >
              <Icon
                name={offset < 0 ? "chevron-left" : "chevron-right"}
                size={22}
                color={landingColors.ink}
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export function LearnPage({
  progress,
  scrollY,
  reduced,
  chapter,
  playable,
  onMove,
  onCoach,
  onStartLesson,
  onOpenPath,
}: {
  progress: LearningProgress;
  scrollY: Animated.Value;
  reduced: boolean;
  chapter: Lesson;
  playable: boolean;
  onMove: (offset: number) => void;
  onCoach: () => void;
  onStartLesson: () => void;
  onOpenPath: () => void;
}) {
  const { language, completed, dailyGoal, activity } = progress;
  const index = lessons.indexOf(chapter);
  const minutes = activity[dayKey()] ?? 0;
  const [revealed, setRevealed] = useState(false);
  const [flip] = useState(() => new Animated.Value(1));

  const reveal = () => {
    setRevealed((value) => !value);
    if (reduced) return;
    flip.setValue(0);
    Animated.spring(flip, {
      toValue: 1,
      stiffness: 160,
      damping: 19,
      useNativeDriver: native,
    }).start();
  };

  return (
    <View style={styles.learn}>
      <Text accessibilityRole="header" style={styles.headline}>
        {
          tr("Let’s talk Kannada.", "चलिए, कन्नड़ बोलें।", "ಕನ್ನಡ ಮಾತಾಡೋಣ.")[
            language
          ]
        }
      </Text>
      <View style={styles.scene}>
        <MitraStage
          chapter={chapter}
          guideName={progress.guideName.trim() || "Mitra"}
          language={language}
          scroll={scrollY}
          reduced={reduced}
          onMove={onMove}
          onCoach={onCoach}
        />
        <View style={styles.lessonContent}>
          <View style={styles.lessonMeta}>
            <View style={styles.lessonIcon}>
              <Icon
                name={chapter.icon}
                size={20}
                color={landingColors.violet}
              />
            </View>
            <Text style={styles.label}>
              {tr("Conversation", "बातचीत", "ಸಂಭಾಷಣೆ")[language]} {index + 1} /{" "}
              {lessons.length}
            </Text>
          </View>
          <Text accessibilityRole="header" style={styles.sceneTitle}>
            {chapter.title[language]}
          </Text>
          <Text style={styles.body}>{chapter.goal[language]}</Text>
          <ActionButton
            title={
              (!playable
                ? tr(
                    "View on your path",
                    "अपनी राह पर देखें",
                    "ನಿಮ್ಮ ಹಾದಿಯಲ್ಲಿ ನೋಡಿ",
                  )
                : completed.includes(chapter.id)
                  ? tr(
                      "Replay lesson",
                      "दोबारा अभ्यास करें",
                      "ಮತ್ತೆ ಅಭ್ಯಾಸ ಮಾಡಿ",
                    )
                  : tr(
                      "Start conversation",
                      "बातचीत शुरू करें",
                      "ಸಂಭಾಷಣೆ ಆರಂಭಿಸಿ",
                    ))[language]
            }
            onPress={playable ? onStartLesson : onOpenPath}
            variant="primary"
            style={styles.primary}
          />
        </View>
      </View>
      <View style={styles.goal}>
        <View style={styles.lessonMeta}>
          <Icon name="timer-outline" size={21} color={landingColors.violet} />
          <Text style={styles.goalLabel}>
            {tr("Daily goal", "रोज़ का लक्ष्य", "ದಿನದ ಗುರಿ")[language]}
          </Text>
          <Text style={styles.goalValue}>
            {Math.floor(minutes)} / {dailyGoal}{" "}
            {tr("min", "मिनट", "ನಿಮಿಷ")[language]}
          </Text>
        </View>
        <ProgressBar
          value={(minutes * 100) / dailyGoal}
          color={landingColors.violet}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: revealed }}
        onPress={reveal}
      >
        <Animated.View
          style={[
            styles.phrase,
            !reduced && {
              transform: [
                { perspective: 750 },
                {
                  rotateY: flip.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["-22deg", "0deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.lessonMeta}>
            <Icon name="cards-outline" size={20} color={landingColors.violet} />
            <Text style={styles.label}>
              {
                (revealed
                  ? tr("Hide meaning", "अर्थ छिपाएँ", "ಅರ್ಥ ಮರೆಮಾಡಿ")
                  : tr("Reveal meaning", "अर्थ देखें", "ಅರ್ಥ ನೋಡಿ"))[language]
              }
            </Text>
            <Icon
              name={revealed ? "chevron-up" : "chevron-down"}
              size={22}
              color={landingColors.violet}
            />
          </View>
          {revealed ? (
            <PhraseText id="hello" language={language} />
          ) : (
            <Text style={styles.sceneTitle}>ನಮಸ್ಕಾರ</Text>
          )}
        </Animated.View>
      </Pressable>
      <ActionButton
        title={
          tr("Explore your path", "सीखने की राह देखें", "ಕಲಿಕೆಯ ಹಾದಿ ನೋಡಿ")[
            language
          ]
        }
        variant="subtle"
        icon="map-marker-path"
        onPress={onOpenPath}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  learn: { gap: 18 },
  headline: {
    color: landingColors.ink,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1.5,
  },
  scene: {
    borderRadius: 29,
    borderColor: landingColors.line,
    borderWidth: 1,
    overflow: "hidden",
    backgroundColor: landingColors.white,
  },
  stage: { height: 238, overflow: "hidden", backgroundColor: "#EAE1FE" },
  welcomeStage: { height: 226, borderRadius: 29 },
  halo: {
    position: "absolute",
    right: -65,
    top: -108,
    width: 324,
    height: 324,
    borderRadius: 162,
    backgroundColor: "#F4EDFF",
  },
  ring: {
    position: "absolute",
    left: "-8%",
    top: 29,
    width: "117%",
    height: 158,
    borderRadius: 200,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  glyph: {
    position: "absolute",
    top: 25,
    left: "8%",
    color: "#CCBDEF",
    fontSize: 118,
    lineHeight: 144,
    fontWeight: "700",
  },
  plinth: {
    position: "absolute",
    left: "50%",
    marginLeft: -71,
    top: 169,
    width: 176,
    height: 46,
    borderRadius: 90,
    backgroundColor: "#BBABE7",
  },
  plinthTop: {
    position: "absolute",
    left: "50%",
    marginLeft: -71,
    top: 161,
    width: 176,
    height: 43,
    borderRadius: 88,
    backgroundColor: "#F6F0FF",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  character: { position: "absolute", top: -3, left: "50%", marginLeft: -83 },
  greeting: {
    position: "absolute",
    left: 17,
    bottom: 17,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: "#F9F5FF",
  },
  greetingText: {
    color: landingColors.violet,
    fontSize: 14,
    fontWeight: "700",
  },
  coachTarget: {
    position: "absolute",
    right: "16%",
    left: "23%",
    top: 8,
    bottom: 9,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  coachChip: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    maxWidth: "100%",
    minHeight: 44,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#ECE4FD",
  },
  coachName: {
    color: landingColors.violet,
    fontSize: 13,
    fontWeight: "800",
    flexShrink: 1,
  },
  controls: {
    position: "absolute",
    right: 10,
    left: 10,
    bottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  arrow: {
    minHeight: 44,
    minWidth: 44,
    borderRadius: 23,
    backgroundColor: "#FFFFFFC9",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.68 },
  lessonContent: { padding: 16, gap: 8 },
  lessonMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  lessonIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: "#F0E9FF",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flex: 1,
    color: landingColors.violet,
    fontSize: 12,
    fontWeight: "700",
  },
  sceneTitle: { color: landingColors.ink, fontSize: 25, fontWeight: "800" },
  body: { color: landingColors.muted, fontSize: 14, lineHeight: 21 },
  primary: {
    backgroundColor: landingColors.violet,
    marginTop: 6,
    shadowColor: "#5435A7",
  },
  goal: {
    gap: 11,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: landingColors.line,
    backgroundColor: landingColors.white,
    padding: 14,
  },
  goalLabel: {
    flex: 1,
    color: landingColors.ink,
    fontSize: 14,
    fontWeight: "700",
  },
  goalValue: { color: landingColors.muted, fontSize: 13, fontWeight: "600" },
  phrase: { gap: 8, borderRadius: 21, backgroundColor: "#F1EBFF", padding: 14 },
});
