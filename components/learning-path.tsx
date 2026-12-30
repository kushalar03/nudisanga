import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { playLearningHaptic } from "@/lib/learning-haptics";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";

import { GuideAvatar } from "@/components/guide-avatar";
import { GlassFinish } from "@/components/glass-finish";
import { ActionButton, ProgressBar } from "@/components/orbit-ui";
import { landingColors as colors } from "@/constants/landing-colors";
import {
  courseLevels,
  lessons,
  tr,
  type Lang,
  type Lesson,
} from "@/content/conversations";
import {
  recommendedLesson,
  type LearningProgress,
} from "@/lib/learning-progress";

const nativeMotion = Platform.OS !== "web";
const unlockDuration = 650;
const stops = [0.24, 0.39, 0.75, 0.66, 0.29];
const tokenSize = 60;
const zoneColors = [
  {
    ground: "#EEE6FD",
    contour: "#E2D1FA",
    detail: "#7551B6",
    jewel: "#9E6DE4",
  },
  {
    ground: "#FCEAE5",
    contour: "#F6D8CD",
    detail: "#A45B52",
    jewel: "#E3877A",
  },
  {
    ground: "#E5F3EF",
    contour: "#D2E9E4",
    detail: "#34776E",
    jewel: "#56A89A",
  },
  {
    ground: "#E8EDFE",
    contour: "#D6DEFA",
    detail: "#5664AE",
    jewel: "#7D8AE4",
  },
] as const;
const units = courseLevels.map((level, index) => {
  const sessions = lessons.filter((lesson) => lesson.level === level.id);
  return {
    ...level,
    sessions,
    icon: sessions[0].icon,
    theme: zoneColors[index % zoneColors.length],
  };
});

type Point = { x: number; y: number };

function trail(points: readonly Point[]) {
  return points
    .map((point, index) => {
      if (index === 0) return `M ${point.x},${point.y}`;
      const previous = points[index - 1];
      const middle = (previous.y + point.y) / 2;
      return `C ${previous.x},${middle} ${point.x},${middle} ${point.x},${point.y}`;
    })
    .join(" ");
}

export function PathPage({
  progress,
  onStartLesson,
  reduced,
  scrollY,
  lessonOpen,
  onRevealUnlock,
}: {
  progress: LearningProgress;
  onStartLesson: (lesson: Lesson) => void;
  reduced: boolean;
  scrollY: Animated.Value;
  lessonOpen: boolean;
  onRevealUnlock: (offset: number) => void;
}) {
  const { language } = progress;
  const completed = new Set(progress.completed);
  const next = recommendedLesson(progress);
  const finished = completed.has(next.id);
  const nextId = finished ? null : next.id;
  const previousNext = useRef(nextId);
  const [unlocked, setUnlocked] = useState<string | null>(null);
  const map = useRef<ComponentRef<typeof View>>(null);

  const revealStop = useCallback(
    (stop: ComponentRef<typeof View>) => {
      if (map.current) {
        stop.measureLayout(
          map.current,
          (_x, y) => onRevealUnlock(y),
          () => {},
        );
      }
    },
    [onRevealUnlock],
  );

  useEffect(() => {
    if (nextId === previousNext.current) return;
    previousNext.current = nextId;
    setUnlocked(nextId);
  }, [nextId]);

  useEffect(() => {
    if (!unlocked || lessonOpen) return;
    const timer = setTimeout(
      () => setUnlocked(null),
      reduced ? 150 : unlockDuration + 370,
    );
    return () => clearTimeout(timer);
  }, [lessonOpen, reduced, unlocked]);

  return (
    <View ref={map} collapsable={false} style={styles.screen}>
      <View style={styles.hero}>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.heroHalo}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.heroBird,
            !reduced && {
              transform: [
                {
                  translateY: scrollY.interpolate({
                    inputRange: [0, 220],
                    outputRange: [0, 20],
                    extrapolate: "clamp",
                  }),
                },
              ],
            },
          ]}
        >
          <GuideAvatar size={116} />
        </Animated.View>
        <Text accessibilityRole="header" style={styles.heading}>
          {
            tr("Your Kannada path", "आपकी कन्नड़ की राह", "ನಿಮ್ಮ ಕನ್ನಡದ ಹಾದಿ")[
              language
            ]
          }
        </Text>
        <View style={styles.heroProgress}>
          <Text accessibilityLiveRegion="polite" style={styles.progressLabel}>
            {completed.size} / {lessons.length}{" "}
            {tr("lessons complete", "पाठ पूरे", "ಪಾಠಗಳು ಪೂರ್ಣ")[language]}
          </Text>
          <ProgressBar
            value={(completed.size * 100) / lessons.length}
            color={colors.violet}
          />
        </View>
        <View style={styles.continueArea}>
          <Text style={styles.nextTitle}>{next.title[language]}</Text>
          <ActionButton
            title={
              (finished
                ? tr("Practice again", "फिर अभ्यास करें", "ಮತ್ತೆ ಅಭ್ಯಾಸ ಮಾಡಿ")
                : tr(
                    "Continue learning",
                    "सीखना जारी रखें",
                    "ಕಲಿಕೆ ಮುಂದುವರಿಸಿ",
                  ))[language]
            }
            onPress={() => onStartLesson(next)}
            variant="primary"
            style={styles.primary}
          />
        </View>
      </View>
      <View style={styles.world}>
        {units.map((unit, index) => (
          <View key={unit.id}>
            {index > 0 && <View pointerEvents="none" style={styles.bridge} />}
            <TrailUnit
              unit={unit}
              number={index + 1}
              language={language}
              completed={completed}
              nextId={nextId}
              animatedUnlock={lessonOpen ? null : unlocked}
              onRevealUnlock={revealStop}
              reduced={reduced}
              onStartLesson={onStartLesson}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

function TrailUnit({
  unit,
  number,
  language,
  completed,
  nextId,
  animatedUnlock,
  onRevealUnlock,
  reduced,
  onStartLesson,
}: {
  unit: (typeof units)[number];
  number: number;
  language: Lang;
  completed: ReadonlySet<string>;
  nextId: string | null;
  animatedUnlock: string | null;
  onRevealUnlock: (stop: ComponentRef<typeof View>) => void;
  reduced: boolean;
  onStartLesson: (lesson: Lesson) => void;
}) {
  const [width, setWidth] = useState(0);
  const [centers, setCenters] = useState<Record<number, number>>({});
  const fractions = unit.sessions.map((_, index) =>
    number % 2 === 1
      ? stops[index % stops.length]
      : 1 - stops[index % stops.length],
  );
  const points = fractions.map((fraction, index) => ({
    x: fraction * width,
    y: centers[index],
  }));
  const ready = width > 0 && points.every((point) => point.y !== undefined);
  const totalDone = unit.sessions.filter((session) =>
    completed.has(session.id),
  ).length;

  return (
    <View style={[styles.unit, { backgroundColor: unit.theme.ground }]}>
      <View style={styles.unitHeader}>
        <View
          style={[styles.emblem, { borderBottomColor: unit.theme.contour }]}
        >
          <Icon name={unit.icon} size={24} color={unit.theme.detail} />
        </View>
        <View style={styles.unitText}>
          <Text style={[styles.unitNumber, { color: unit.theme.detail }]}>
            {tr("Unit", "इकाई", "ಘಟಕ")[language]} {number}
          </Text>
          <Text accessibilityRole="header" style={styles.unitTitle}>
            {unit.title[language]}
          </Text>
        </View>
        <Text
          accessibilityLabel={`${totalDone} / ${unit.sessions.length} ${tr("completed", "पूरे", "ಪೂರ್ಣ")[language]}`}
          style={styles.unitCount}
        >
          {totalDone}/{unit.sessions.length}
        </Text>
      </View>
      <View
        style={styles.route}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={StyleSheet.absoluteFill}
        >
          <View
            style={[
              styles.contour,
              { backgroundColor: unit.theme.contour, top: 36, right: -66 },
            ]}
          />
          <View
            style={[
              styles.contour,
              { backgroundColor: unit.theme.contour, bottom: -18, left: -86 },
            ]}
          />
          <View style={[styles.scenery, { right: "10%", top: 121 }]}>
            <Icon name="creation-outline" size={32} color={unit.theme.jewel} />
          </View>
          <View style={[styles.scenery, { left: "12%", bottom: 128 }]}>
            <Icon name="diamond-stone" size={28} color={unit.theme.jewel} />
          </View>
          {ready && (
            <Svg width="100%" height="100%">
              <Path
                d={trail(points)}
                stroke={unit.theme.contour}
                strokeWidth={26}
                fill="none"
                strokeLinecap="round"
              />
              <Path
                d={trail(points)}
                stroke="#FFFFFFEA"
                strokeWidth={17}
                fill="none"
                strokeLinecap="round"
              />
              <Path
                d={trail(points)}
                stroke={unit.theme.jewel}
                strokeWidth={2.5}
                strokeDasharray="1 8"
                fill="none"
                strokeLinecap="round"
              />
              {unit.sessions.slice(0, -1).map((session, index) => {
                const following = unit.sessions[index + 1];
                return completed.has(session.id) &&
                  (completed.has(following.id) || following.id === nextId) ? (
                  <Path
                    key={session.id}
                    d={trail(points.slice(index, index + 2))}
                    stroke="#8667D6"
                    strokeWidth={9}
                    fill="none"
                    strokeLinecap="round"
                  />
                ) : null;
              })}
            </Svg>
          )}
        </View>
        {unit.sessions.map((session, index) => (
          <TrailStop
            key={session.id}
            session={session}
            language={language}
            fraction={fractions[index]}
            stage={
              completed.has(session.id)
                ? "done"
                : session.id === nextId
                  ? "next"
                  : "locked"
            }
            animateUnlock={animatedUnlock === session.id}
            onRevealUnlock={onRevealUnlock}
            reduced={reduced}
            onLayout={(center) =>
              setCenters((previous) =>
                previous[index] === center
                  ? previous
                  : { ...previous, [index]: center },
              )
            }
            onPress={() => onStartLesson(session)}
          />
        ))}
      </View>
    </View>
  );
}

const tokenColors = {
  done: { face: "#CCEFE3", base: "#69B9A7", border: "#F2FFF8", ink: "#256D62" },
  next: { face: "#6845C8", base: "#44278B", border: "#A083EC", ink: "#FFFFFF" },
  locked: {
    face: "#F6F2FC",
    base: "#D2C7E6",
    border: "#FFFFFF",
    ink: "#75668D",
  },
  recap: {
    face: "#FFE4AD",
    base: "#D39F60",
    border: "#FFF4D9",
    ink: "#754422",
  },
};

function TrailStop({
  session,
  language,
  fraction,
  stage,
  animateUnlock,
  onRevealUnlock,
  reduced,
  onLayout,
  onPress,
}: {
  session: Lesson;
  language: Lang;
  fraction: number;
  stage: "done" | "next" | "locked";
  animateUnlock: boolean;
  onRevealUnlock: (stop: ComponentRef<typeof View>) => void;
  reduced: boolean;
  onLayout: (center: number) => void;
  onPress: () => void;
}) {
  const [press] = useState(() => new Animated.Value(0));
  const [lift] = useState(() => new Animated.Value(1));
  const [ripple] = useState(() => new Animated.Value(0));
  const stop = useRef<ComponentRef<typeof View>>(null);
  const locked = stage === "locked";

  useEffect(() => {
    if (animateUnlock && stop.current) onRevealUnlock(stop.current);
    if (!animateUnlock || reduced) {
      lift.setValue(1);
      ripple.setValue(0);
      return;
    }
    lift.setValue(0);
    ripple.setValue(1);
    const motion = Animated.sequence([
      Animated.delay(290),
      Animated.parallel([
        Animated.spring(lift, {
          toValue: 1,
          stiffness: 165,
          damping: 11,
          mass: 0.75,
          useNativeDriver: nativeMotion,
        }),
        Animated.timing(ripple, {
          toValue: 0,
          duration: unlockDuration,
          useNativeDriver: nativeMotion,
        }),
      ]),
    ]);
    motion.start();
    return () => motion.stop();
  }, [animateUnlock, reduced, lift, ripple, onRevealUnlock]);

  const style =
    tokenColors[session.recap && stage === "next" ? "recap" : stage];
  const left = fraction <= 0.5;
  const offset = `${fraction * 100}%` as const;
  const label = locked
    ? tr("Locked", "अभी बंद", "ಲಾಕ್ ಆಗಿದೆ")[language]
    : stage === "done"
      ? tr("Completed", "पूरा हुआ", "ಪೂರ್ಣವಾಗಿದೆ")[language]
      : tr("Play next", "अगला पाठ", "ಮುಂದಿನ ಪಾಠ")[language];
  const icon = locked
    ? "lock-outline"
    : stage === "done"
      ? "check-bold"
      : session.recap
        ? "flag-checkered"
        : "play";

  const pressTo = (value: number) => {
    if (reduced) return;
    Animated.spring(press, {
      toValue: value,
      stiffness: 380,
      damping: 20,
      mass: 0.65,
      useNativeDriver: nativeMotion,
    }).start();
  };

  return (
    <Pressable
      ref={stop}
      accessibilityRole="button"
      accessibilityLabel={`${session.title[language]}. ${label}`}
      accessibilityState={{ disabled: locked }}
      disabled={locked}
      onLayout={({ nativeEvent: { layout } }) =>
        onLayout(layout.y + layout.height / 2)
      }
      onPress={() => {
        playLearningHaptic("selection");
        onPress();
      }}
      onPressIn={() => pressTo(1)}
      onPressOut={() => pressTo(0)}
      style={styles.stop}
    >
      <View
        pointerEvents="none"
        style={[styles.tokenPosition, { left: offset }]}
      >
        {stage === "next" && (
          <>
            <View style={styles.tokenRing} />
            <View style={styles.trailGuide}>
              <GuideAvatar
                size={48}
                reducedMotion={reduced}
                celebrating={animateUnlock}
              />
            </View>
          </>
        )}
        {animateUnlock && !reduced && (
          <Animated.View
            style={[
              styles.ripple,
              {
                opacity: ripple,
                transform: [
                  {
                    scale: ripple.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1.62, 0.92],
                    }),
                  },
                ],
              },
            ]}
          />
        )}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            !reduced && {
              transform: [
                {
                  scale: lift.interpolate({
                    inputRange: [0, 1.4],
                    outputRange: [0.7, 1.12],
                    extrapolate: "clamp",
                  }),
                },
                {
                  translateY: lift.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.tokenBase, { backgroundColor: style.base }]} />
          <Animated.View
            style={[
              styles.tokenFace,
              { backgroundColor: style.face, borderColor: style.border },
              !reduced && {
                transform: [
                  { perspective: 400 },
                  {
                    translateY: press.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 6],
                    }),
                  },
                  {
                    rotateX: press.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "-11deg"],
                    }),
                  },
                ],
              },
            ]}
          >
            {stage === "next" && !session.recap ? (
              <GlassFinish
                tone="violet"
                radius={tokenSize}
                reflection={reduced ? undefined : press}
              />
            ) : (
              <View style={styles.shine} />
            )}
            <Icon name={icon} size={locked ? 21 : 26} color={style.ink} />
          </Animated.View>
        </Animated.View>
      </View>
      <View
        style={[
          styles.label,
          left
            ? { marginLeft: offset, paddingLeft: 40 }
            : {
                marginRight: `${(1 - fraction) * 100}%`,
                paddingRight: 40,
                alignItems: "flex-end",
              },
        ]}
      >
        {stage === "next" && <Text style={styles.nextBadge}>{label}</Text>}
        <Text
          style={[
            styles.stopTitle,
            !left && styles.alignRight,
            locked && styles.lockedTitle,
          ]}
        >
          {session.title[language]}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trailGuide: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    top: -34,
    left: 30,
    height: 42,
    width: 42,
    zIndex: 4,
    borderRadius: 15,
    borderColor: "#FFFFFF",
    borderWidth: 2,
    backgroundColor: "#F6ECFF",
    shadowColor: "#4A2B83",
    shadowOpacity: 0.19,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 7,
    elevation: 4,
  },
  screen: { gap: 17 },
  hero: {
    backgroundColor: "#F0E9FF",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 17,
    gap: 10,
    overflow: "hidden",
  },
  heroHalo: {
    position: "absolute",
    top: -37,
    right: -35,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "#E5D7FB",
  },
  heroBird: { position: "absolute", top: 0, right: 3 },
  heading: {
    paddingRight: 112,
    color: colors.ink,
    fontSize: 33,
    fontWeight: "800",
    letterSpacing: -1.2,
  },
  heroProgress: { width: "65%", gap: 6 },
  progressLabel: { color: colors.muted, fontSize: 13, fontWeight: "700" },
  continueArea: { marginTop: 7, gap: 7 },
  nextTitle: { color: colors.ink, fontSize: 15, fontWeight: "800" },
  primary: { backgroundColor: colors.violet, shadowColor: colors.violet },
  world: { borderRadius: 25 },
  bridge: {
    height: 15,
    width: 18,
    backgroundColor: "#D9C9F4",
    alignSelf: "center",
  },
  unit: {
    borderRadius: 27,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  unitHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 13,
    backgroundColor: "#FFFFFFB8",
  },
  emblem: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  unitText: { flex: 1, gap: 2 },
  unitNumber: { fontSize: 11, fontWeight: "800" },
  unitTitle: { color: colors.ink, fontSize: 18, fontWeight: "800" },
  unitCount: {
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: "#FFFFFF",
    color: colors.violet,
    fontWeight: "800",
    fontSize: 12,
  },
  route: { paddingVertical: 9 },
  contour: {
    width: 172,
    height: 124,
    borderRadius: 94,
    position: "absolute",
    opacity: 0.6,
  },
  scenery: {
    position: "absolute",
    opacity: 0.34,
    transform: [{ rotate: "-13deg" }],
  },
  stop: { minHeight: 86, justifyContent: "center", paddingVertical: 9 },
  tokenPosition: {
    position: "absolute",
    top: "50%",
    marginTop: -tokenSize / 2 - 2,
    marginLeft: -tokenSize / 2,
    width: tokenSize,
    height: tokenSize,
  },
  tokenRing: {
    position: "absolute",
    top: -6,
    right: -6,
    bottom: -10,
    left: -6,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: "#936CE2",
    backgroundColor: "#F8F0FF",
  },
  ripple: {
    ...StyleSheet.absoluteFill,
    borderWidth: 2,
    borderColor: "#8661DE",
    borderRadius: 99,
    backgroundColor: "#CCB7FB66",
  },
  tokenBase: {
    ...StyleSheet.absoluteFill,
    top: 6,
    bottom: -6,
    borderRadius: tokenSize / 2,
  },
  tokenFace: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokenSize / 2,
    borderWidth: 2,
  },
  shine: {
    position: "absolute",
    top: 6,
    left: 8,
    width: 26,
    height: 12,
    borderRadius: 10,
    transform: [{ rotate: "-24deg" }],
    backgroundColor: "#FFFFFF36",
  },
  label: { gap: 4, paddingHorizontal: 10 },
  nextBadge: {
    alignSelf: "flex-start",
    color: colors.violet,
    backgroundColor: "#F9F4FF",
    fontSize: 11,
    fontWeight: "800",
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  stopTitle: { color: colors.ink, fontSize: 14, fontWeight: "800" },
  lockedTitle: { color: colors.muted, fontWeight: "600" },
  alignRight: { textAlign: "right" },
});
