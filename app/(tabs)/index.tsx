import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { clearOldRehearsalRecordings } from "@/lib/rehearsal-recordings";
import { playLearningHaptic } from "@/lib/learning-haptics";
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { AccountPanel } from "@/components/learning-account";
import { useAccountProgress } from "@/hooks/use-account-progress";
import { CoachSheet } from "@/components/coach-sheet";
import { ConversationLesson } from "@/components/conversation-lesson";
import { PathPage } from "@/components/learning-path";
import { ActionButton, type Lang, type TabKey } from "@/components/orbit-ui";
import {
  PhrasebookPage,
  PracticePage,
  ProfilePage,
} from "@/components/other-pages";
import { LearnPage, MitraStage } from "@/components/today-page";
import { GuideAvatar } from "@/components/guide-avatar";
import { MitraCue } from "@/components/mitra-cue";
import { GlassFinish } from "@/components/glass-finish";
import { landingColors } from "@/constants/landing-colors";
import {
  languageNames,
  lessons,
  tr,
  type Lesson,
  type PhraseId,
} from "@/content/conversations";
import {
  dayKey,
  recordPhraseReview,
  recommendedLesson,
  scheduleLearnedPhrases,
  streakDays,
  type LearningProgress,
} from "@/lib/learning-progress";

const native = Platform.OS !== "web";

const tabs = [
  {
    key: "learn",
    icon: "home-variant-outline",
    label: tr("Learn", "सीखें", "ಕಲಿಯಿರಿ"),
  },
  { key: "path", icon: "map-marker-path", label: tr("Path", "राह", "ಹಾದಿ") },
  {
    key: "practice",
    icon: "microphone-outline",
    label: tr("Speak", "बोलें", "ಮಾತಾಡಿ"),
  },
  {
    key: "phrases",
    icon: "bookmark-outline",
    label: tr("Phrases", "वाक्य", "ವಾಕ್ಯಗಳು"),
  },
  { key: "you", icon: "account-outline", label: tr("You", "आप", "ನೀವು") },
] as const;

const guidance = {
  practice: tr(
    "Pick a scene and rehearse a line with me.",
    "एक स्थिति चुनें और मेरे साथ बोलकर देखें।",
    "ಒಂದು ಸನ್ನಿವೇಶ ಆರಿಸಿ, ನನ್ನ ಜೊತೆ ಮಾತನಾಡಿ.",
  ),
  phrases: tr(
    "Tap a speaker to hear a phrase, then say it aloud.",
    "वाक्य सुनने के लिए स्पीकर दबाएँ, फिर उसे बोलें।",
    "ಕೇಳಲು ಸ್ಪೀಕರ್ ಒತ್ತಿ, ನಂತರ ಮಾತನ್ನು ಹೇಳಿ.",
  ),
  you: tr(
    "Set a goal and choose how you’d like to learn.",
    "लक्ष्य तय करें और सीखने का तरीका चुनें।",
    "ಗುರಿ ನಿಗದಿಪಡಿಸಿ, ಕಲಿಯುವ ವಿಧಾನ ಆರಿಸಿ.",
  ),
};

function JourneyDock({
  active,
  language,
  reduced,
  onSelect,
}: {
  active: TabKey;
  language: Lang;
  reduced: boolean;
  onSelect: (tab: TabKey) => void;
}) {
  const [width, setWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(0));
  const [hop] = useState(() => new Animated.Value(0));
  const index = tabs.findIndex((item) => item.key === active);
  const cell = width / tabs.length;

  useEffect(() => {
    if (reduced || !cell) {
      position.setValue(index * cell);
      hop.setValue(0);
      return;
    }
    hop.setValue(0);
    const motion = Animated.parallel([
      Animated.spring(position, {
        toValue: index * cell,
        damping: 25,
        stiffness: 214,
        useNativeDriver: native,
      }),
      Animated.sequence([
        Animated.timing(hop, {
          toValue: 1,
          duration: 145,
          useNativeDriver: native,
        }),
        Animated.spring(hop, {
          toValue: 0,
          damping: 10,
          stiffness: 180,
          useNativeDriver: native,
        }),
      ]),
    ]);
    motion.start();
    return () => motion.stop();
  }, [cell, hop, index, position, reduced]);

  return (
    <View style={styles.dock}>
      <View
        accessibilityRole="tablist"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.tabBar}
      >
        <GlassFinish tone="frost" radius={27} />
        {cell > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.dockIndicator,
              { width: cell, transform: [{ translateX: position }] },
            ]}
          >
            <Animated.View
              style={[
                styles.selectedIcon,
                {
                  transform: [
                    {
                      scaleX: hop.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.22],
                      }),
                    },
                    {
                      scaleY: hop.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 0.86],
                      }),
                    },
                  ],
                },
              ]}
            >
              <GlassFinish tone="frost" radius={14} />
            </Animated.View>
            <Animated.View
              style={[
                styles.dockBird,
                {
                  transform: [
                    {
                      translateY: hop.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -15],
                      }),
                    },
                  ],
                },
              ]}
            >
              <GuideAvatar size={30} />
            </Animated.View>
          </Animated.View>
        )}
        {tabs.map((item) => {
          const selected = item.key === active;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityLabel={item.label[language]}
              accessibilityState={{ selected }}
              onPress={() => onSelect(item.key)}
              style={({ pressed }) => [
                styles.tab,
                pressed && styles.controlPressed,
              ]}
            >
              <View style={styles.tabIcon}>
                <Icon
                  name={item.icon}
                  color={selected ? landingColors.violet : landingColors.muted}
                  size={21}
                />
              </View>
              <Text style={[styles.tabLabel, selected && styles.selectedLabel]}>
                {item.label[language]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Wordmark() {
  return (
    <View style={styles.wordmark}>
      <View style={styles.mark} accessible={false}>
        <Text allowFontScaling={false} style={styles.markGlyph}>
          ಕ
        </Text>
      </View>
      <Text style={styles.brand}>NudiSanga</Text>
    </View>
  );
}

function Welcome({
  accounts,
  progress,
  reduced,
  onChange,
}: {
  accounts: ReturnType<typeof useAccountProgress>;
  progress: LearningProgress;
  reduced: boolean;
  onChange: (patch: Partial<LearningProgress>) => void;
}) {
  const { language, guideName } = progress;
  const [scroll] = useState(() => new Animated.Value(0));
  return (
    <Animated.ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.welcome}
      scrollEventThrottle={16}
      onScroll={
        reduced
          ? undefined
          : Animated.event(
              [{ nativeEvent: { contentOffset: { y: scroll } } }],
              { useNativeDriver: native },
            )
      }
    >
      <Wordmark />
      <MitraStage language={language} reduced={reduced} scroll={scroll} />
      <View style={styles.welcomeIntro}>
        <Text accessibilityRole="header" style={styles.welcomeTitle}>
          {
            tr(
              "Start speaking Kannada.",
              "कन्नड़ बोलना शुरू करें।",
              "ಕನ್ನಡ ಮಾತಾಡಲು ಶುರು ಮಾಡಿ.",
            )[language]
          }
        </Text>
        <Text style={styles.welcomeBody}>
          {
            tr(
              "Practice the conversations you’ll have every day.",
              "रोज़ की बातचीत का अभ्यास करें।",
              "ದಿನನಿತ್ಯದ ಸಂಭಾಷಣೆಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ.",
            )[language]
          }
        </Text>
      </View>
      <View style={styles.welcomeField}>
        <Text style={styles.fieldLabel}>
          {
            tr("Learn through", "इस भाषा में सीखें", "ಈ ಭಾಷೆಯಲ್ಲಿ ಕಲಿಯಿರಿ")[
              language
            ]
          }
        </Text>
        <View style={styles.welcomeLanguages}>
          {(["en", "hi", "kn"] as const).map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: language === value }}
              onPress={() => onChange({ language: value })}
              style={({ pressed }) => [
                styles.welcomeLanguage,
                language === value && styles.welcomeLanguageSelected,
                pressed && styles.controlPressed,
              ]}
            >
              <Text
                style={[
                  styles.languageText,
                  language === value && styles.languageTextSelected,
                ]}
              >
                {languageNames[value]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.welcomeField}>
        <Text style={styles.fieldLabel}>
          {
            tr(
              "Name your guide",
              "अपने साथी का नाम रखें",
              "ನಿಮ್ಮ ಸಂಗಾತಿಗೆ ಹೆಸರಿಡಿ",
            )[language]
          }
        </Text>
        <TextInput
          accessibilityLabel={
            tr("Guide name", "साथी का नाम", "ಸಂಗಾತಿಯ ಹೆಸರು")[language]
          }
          value={guideName}
          onChangeText={(name) => onChange({ guideName: name })}
          placeholder="Mitra"
          placeholderTextColor={landingColors.muted}
          maxLength={18}
          autoCorrect={false}
          returnKeyType="done"
          style={styles.nameInput}
        />
      </View>
      <ActionButton
        title={
          tr("Start learning", "सीखना शुरू करें", "ಕಲಿಯಲು ಪ್ರಾರಂಭಿಸಿ")[language]
        }
        onPress={() =>
          onChange({ onboarded: true, guideName: guideName.trim() || "Mitra" })
        }
        variant="primary"
        style={styles.welcomePrimary}
      />
      <AccountPanel language={language} accounts={accounts} welcome />
    </Animated.ScrollView>
  );
}

export default function HomeScreen() {
  const [coachOpen, setCoachOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>("learn");
  const accounts = useAccountProgress();
  const { progress, setProgress, hydrated, storageError } = accounts;
  const [reduced, setReduced] = useState(true);
  const [featured, setFeatured] = useState<string | null>(null);
  const [practiceLesson, setPracticeLesson] = useState<Lesson | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [page] = useState(() => new Animated.Value(1));
  const transitionDirection = useRef(1);
  const scrollView = useRef<ComponentRef<typeof ScrollView>>(null);
  const revealUnlock = useCallback(
    (offset: number) => {
      scrollView.current?.scrollTo({
        y: Math.max(0, offset - 185),
        animated: !reduced,
      });
    },
    [reduced],
  );
  const { language } = progress;
  const next = recommendedLesson(progress);
  const chapter = lessons.find((item) => item.id === featured) ?? next;
  const coachLesson =
    tab === "practice" ? (practiceLesson ?? chapter) : chapter;
  const chapterPlayable =
    chapter.id === next.id || progress.completed.includes(chapter.id);

  useEffect(() => {
    void clearOldRehearsalRecordings();
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") {
      const preference =
        typeof window === "undefined"
          ? undefined
          : window.matchMedia?.("(prefers-reduced-motion: reduce)");
      setReduced(preference?.matches ?? false);
      const update = (event: MediaQueryListEvent) => setReduced(event.matches);
      preference?.addEventListener("change", update);
      return () => preference?.removeEventListener("change", update);
    }
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active) setReduced(value);
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduced || !progress.onboarded) {
      page.setValue(1);
      return;
    }

    page.setValue(0);
    const transition = Animated.spring(page, {
      toValue: 1,
      stiffness: 150,
      damping: 22,
      useNativeDriver: native,
    });
    transition.start();
    return () => transition.stop();
  }, [page, tab, reduced, progress.onboarded]);

  function selectTab(nextTab: TabKey) {
    if (tab === nextTab) return;
    transitionDirection.current =
      tabs.findIndex(({ key }) => key === nextTab) >
      tabs.findIndex(({ key }) => key === tab)
        ? 1
        : -1;
    playLearningHaptic("selection");
    scrollY.setValue(0);
    setTab(nextTab);
  }

  const onChange = (patch: Partial<LearningProgress>) =>
    setProgress((current) => ({ ...current, ...patch }));
  const toggleSaved = (id: PhraseId) => {
    playLearningHaptic("selection");
    setProgress((current) => ({
      ...current,
      saved: current.saved.includes(id)
        ? current.saved.filter((phrase) => phrase !== id)
        : [...current.saved, id],
    }));
  };

  const finish = (minutes: number, practiced: readonly PhraseId[]) => {
    if (!lesson) return;
    const today = new Date();
    const day = dayKey(today);
    setProgress((current) => ({
      ...scheduleLearnedPhrases(current, practiced, today),
      completed: current.completed.includes(lesson.id)
        ? current.completed
        : [...current.completed, lesson.id],
      activity: {
        ...current.activity,
        [day]: (current.activity[day] ?? 0) + minutes,
      },
    }));
    setFeatured(null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      {!hydrated ? (
        <View style={styles.loading}>
          <Wordmark />
        </View>
      ) : !progress.onboarded ? (
        <Welcome
          accounts={accounts}
          progress={progress}
          reduced={reduced}
          onChange={onChange}
        />
      ) : (
        <View style={styles.shell}>
          <View style={styles.header}>
            <Wordmark />
            <View style={styles.headerControls}>
              <View
                accessible
                accessibilityLabel={
                  streakDays(progress.activity) +
                  " " +
                  tr("day streak", "लगातार दिन", "ಸತತ ದಿನಗಳು")[language]
                }
                style={styles.streak}
              >
                <Icon name="fire" color="#98452B" size={19} />
                <Text style={{ color: "#803824", fontWeight: "800" }}>
                  {streakDays(progress.activity)}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  tr(
                    "Change explanation language",
                    "समझाने की भाषा बदलें",
                    "ವಿವರಣೆಯ ಭಾಷೆ ಬದಲಿಸಿ",
                  )[language]
                }
                style={styles.language}
                onPress={() => selectTab("you")}
              >
                <Text style={styles.headerLanguage}>
                  {language === "en" ? "EN" : languageNames[language]}
                </Text>
              </Pressable>
            </View>
          </View>
          {storageError && (
            <Text accessibilityLiveRegion="polite" style={styles.warning}>
              {
                tr(
                  "Local progress storage is unavailable.",
                  "इस डिवाइस पर प्रगति सहेजना संभव नहीं है।",
                  "ಈ ಸಾಧನದಲ್ಲಿ ಪ್ರಗತಿ ಉಳಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.",
                )[language]
              }
            </Text>
          )}
          <Animated.ScrollView
            key={tab}
            ref={scrollView}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={
              reduced
                ? undefined
                : Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: native },
                  )
            }
          >
            <Animated.View
              style={
                !reduced && {
                  opacity: page.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.65, 1],
                    extrapolate: "clamp",
                  }),
                  transform: [
                    { perspective: 820 },
                    {
                      translateX: page.interpolate({
                        inputRange: [0, 1],
                        outputRange: [18 * transitionDirection.current, 0],
                      }),
                    },
                    {
                      translateY: page.interpolate({
                        inputRange: [0, 1],
                        outputRange: [17, 0],
                      }),
                    },
                    {
                      rotateX: page.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["10deg", "0deg"],
                      }),
                    },
                  ],
                }
              }
            >
              {tab !== "learn" && tab !== "path" && (
                <View style={styles.guideSpacing}>
                  <MitraCue
                    name={progress.guideName.trim() || "Mitra"}
                    message={guidance[tab][language]}
                    reduced={reduced}
                    onPress={() => {
                      playLearningHaptic("selection");
                      setCoachOpen(true);
                    }}
                  />
                </View>
              )}
              {tab === "learn" && (
                <LearnPage
                  progress={progress}
                  chapter={chapter}
                  playable={chapterPlayable}
                  scrollY={scrollY}
                  reduced={reduced}
                  onMove={(offset) => {
                    playLearningHaptic("selection");
                    setFeatured(
                      lessons[
                        (lessons.indexOf(chapter) + offset + lessons.length) %
                          lessons.length
                      ].id,
                    );
                  }}
                  onCoach={() => setCoachOpen(true)}
                  onStartLesson={() => {
                    if (chapterPlayable) {
                      playLearningHaptic("selection");
                      setLesson(chapter);
                    }
                  }}
                  onOpenPath={() => selectTab("path")}
                />
              )}
              {tab === "path" && (
                <PathPage
                  progress={progress}
                  reduced={reduced}
                  scrollY={scrollY}
                  lessonOpen={lesson !== null}
                  onRevealUnlock={revealUnlock}
                  onStartLesson={(item) => {
                    playLearningHaptic("selection");
                    setLesson(item);
                  }}
                />
              )}
              {tab === "practice" && (
                <PracticePage
                  language={language}
                  lesson={practiceLesson ?? chapter}
                  progress={progress}
                  reduced={reduced}
                  onSelectLesson={setPracticeLesson}
                  onRevealCard={() =>
                    scrollView.current?.scrollTo({ y: 0, animated: false })
                  }
                  onReview={(id, recalled) =>
                    setProgress((current) =>
                      recordPhraseReview(current, id, recalled),
                    )
                  }
                />
              )}
              {tab === "phrases" && (
                <PhrasebookPage
                  language={language}
                  saved={progress.saved}
                  onToggleSave={toggleSaved}
                />
              )}
              {tab === "you" && (
                <View style={{ gap: 14 }}>
                  <ProfilePage progress={progress} onChange={onChange} />
                  <AccountPanel language={language} accounts={accounts} />
                </View>
              )}
            </Animated.View>
          </Animated.ScrollView>
          <JourneyDock
            active={tab}
            language={language}
            reduced={reduced}
            onSelect={selectTab}
          />
        </View>
      )}
      {coachOpen && (
        <CoachSheet
          name={progress.guideName.trim() || "Mitra"}
          lesson={coachLesson}
          language={language}
          reduced={reduced}
          review={progress.review}
          onClose={() => setCoachOpen(false)}
          onPractice={() => {
            setCoachOpen(false);
            setPracticeLesson(coachLesson);
            selectTab("practice");
          }}
        />
      )}
      {lesson && (
        <ConversationLesson
          key={lesson.id}
          lesson={lesson}
          language={language}
          reduced={reduced}
          saved={progress.saved}
          guideName={progress.guideName.trim() || "Mitra"}
          onSave={toggleSaved}
          onClose={() => setLesson(null)}
          onFinish={finish}
          onMistake={(id) =>
            setProgress((current) => recordPhraseReview(current, id, false))
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: landingColors.paper },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  shell: { flex: 1, width: "100%", maxWidth: 530, alignSelf: "center" },
  header: {
    minHeight: 57,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 5,
    paddingHorizontal: 18,
  },
  wordmark: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flexShrink: 1,
  },
  mark: {
    width: 37,
    height: 37,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: landingColors.violet,
  },
  markGlyph: { color: "#FFFFFF", fontWeight: "800", fontSize: 22 },
  brand: {
    color: landingColors.ink,
    fontSize: 17,
    letterSpacing: -0.4,
    fontWeight: "800",
    flexShrink: 1,
  },
  headerControls: { flexDirection: "row", alignItems: "center", gap: 7 },
  streak: {
    flexDirection: "row",
    gap: 3,
    paddingHorizontal: 8,
    minHeight: 34,
    alignItems: "center",
    backgroundColor: "#F3E1D1",
    borderRadius: 13,
  },
  language: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  headerLanguage: { color: landingColors.violet, fontWeight: "700" },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 24 },
  warning: { color: "#803824", paddingHorizontal: 18, paddingBottom: 6 },
  guideSpacing: { marginBottom: 17 },
  dock: { paddingTop: 12, paddingHorizontal: 13, paddingBottom: 5 },
  tabBar: {
    backgroundColor: landingColors.white,
    borderWidth: 1,
    borderColor: "#E6DAF5",
    borderRadius: 27,
    flexDirection: "row",
    minHeight: 68,
    paddingTop: 7,
    paddingBottom: 3,
    shadowColor: "#452678",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 13,
    elevation: 6,
  },
  tab: {
    flex: 1,
    minHeight: 55,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabIcon: {
    width: 46,
    height: 31,
    justifyContent: "center",
    alignItems: "center",
  },
  dockIndicator: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
  },
  selectedIcon: {
    backgroundColor: "#D8C4FD",
    marginTop: 13,
    height: 34,
    width: 48,
    borderRadius: 14,
  },
  dockBird: {
    position: "absolute",
    top: -17,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6EBFF",
    borderRadius: 15,
    borderColor: "#FFFFFF",
    borderWidth: 2,
  },
  selectedLabel: { color: landingColors.violet },
  tabLabel: {
    color: landingColors.muted,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  welcome: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 490,
    paddingHorizontal: 21,
    paddingTop: 14,
    paddingBottom: 30,
    gap: 18,
  },
  welcomeIntro: { gap: 7 },
  welcomeTitle: {
    color: landingColors.ink,
    fontSize: 39,
    fontWeight: "800",
    letterSpacing: -1.8,
  },
  welcomeBody: { color: landingColors.muted, fontSize: 15, lineHeight: 23 },
  welcomeField: { gap: 7 },
  fieldLabel: { color: landingColors.ink, fontSize: 14, fontWeight: "700" },
  welcomeLanguages: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  welcomeLanguage: {
    minHeight: 46,
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: landingColors.line,
    borderRadius: 16,
  },
  welcomeLanguageSelected: {
    backgroundColor: "#EDE5FD",
    borderColor: "#C7B4F1",
  },
  languageText: { color: landingColors.muted, fontSize: 14, fontWeight: "700" },
  languageTextSelected: { color: landingColors.violet },
  controlPressed: { opacity: 0.7 },
  welcomePrimary: {
    backgroundColor: landingColors.violet,
    shadowColor: "#5435A7",
  },
  nameInput: {
    minHeight: 49,
    paddingHorizontal: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: landingColors.line,
    backgroundColor: landingColors.white,
    color: landingColors.ink,
    fontSize: 16,
  },
});
