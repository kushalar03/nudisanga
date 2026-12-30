import { useCallback, useEffect, useState } from "react";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { playLearningHaptic } from "@/lib/learning-haptics";
import {
  AppState,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { GuideAvatar } from "@/components/guide-avatar";
import {
  ActionButton,
  Eyebrow,
  LanguagePicker,
  Metric,
  PageTitle,
  Panel,
  PhraseText,
  ProgressBar,
  palette,
} from "@/components/orbit-ui";
import {
  courseLevels,
  lessons,
  phraseIds,
  phrases,
  tr,
  type Lang,
  type Lesson,
  type PhraseId,
} from "@/content/conversations";
import { rehearsalTurns } from "@/content/pilot-conversations";
import { streakDays, type LearningProgress } from "@/lib/learning-progress";
import { RehearsalAudio } from "@/components/rehearsal-audio";
import { DueReview } from "@/components/due-review";
import { phrasebookAudio } from "@/content/phrasebook-audio";
import { referenceAudio } from "@/content/reference-audio";
import { claimAudioPlayback, releaseAudioPlayback } from "@/lib/audio-focus";

export function PracticePage({
  language,
  lesson,
  progress,
  reduced,
  onReview,
  onSelectLesson,
  onRevealCard,
}: {
  language: Lang;
  lesson: Lesson;
  progress: LearningProgress;
  reduced: boolean;
  onReview: (phrase: PhraseId, recalled: boolean) => void;
  onSelectLesson: (lesson: Lesson) => void;
  onRevealCard: () => void;
}) {
  const [level, setLevel] = useState(lesson.level);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [step, setStep] = useState(0);
  const turns = rehearsalTurns(lesson);
  const { id, partner } = turns[step];
  const pickLabel = tr(
    "Choose a conversation",
    "बातचीत चुनें",
    "ಸಂಭಾಷಣೆ ಆರಿಸಿ",
  )[language];

  return (
    <View style={styles.stack}>
      <View style={styles.segment}>
        <Chip
          label={tr("Rehearse", "बोलने का अभ्यास", "ಮಾತಿನ ಅಭ್ಯಾಸ")[language]}
          selected={!reviewing}
          onPress={() => setReviewing(false)}
        />
        <Chip
          label={tr("Review", "दोहराएँ", "ಪುನರಭ್ಯಾಸ")[language]}
          selected={reviewing}
          onPress={() => setReviewing(true)}
        />
      </View>
      {reviewing ? (
        <DueReview
          progress={progress}
          language={language}
          onReview={onReview}
        />
      ) : (
        <Panel style={styles.rehearsal}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${pickLabel}, ${lesson.title[language]}`}
            accessibilityState={{ expanded: chooserOpen }}
            onPress={() => {
              setLevel(lesson.level);
              setChooserOpen(true);
            }}
            style={({ pressed }) => [
              styles.chooserRow,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.featureIcon}>
              <Icon name={lesson.icon} size={22} color={palette.accent} />
            </View>
            <View style={styles.chooserText}>
              <Text accessibilityLiveRegion="polite" style={styles.title}>
                {lesson.title[language]}
              </Text>
              <Text style={styles.body}>{lesson.goal[language]}</Text>
            </View>
            <Icon name="swap-horizontal" size={23} color={palette.accent} />
          </Pressable>
          <View style={styles.turnHeader}>
            <Eyebrow style={styles.chooserText}>
              {
                (partner
                  ? tr("Partner’s line", "सामने वाले की पंक्ति", "ಸಂಗಾತಿಯ ಮಾತು")
                  : tr("Your line", "आपकी पंक्ति", "ನಿಮ್ಮ ಮಾತು"))[language]
              }
            </Eyebrow>
            <Text style={styles.counter}>
              {step + 1} / {turns.length}
            </Text>
          </View>
          <ProgressBar
            value={((step + 1) / turns.length) * 100}
            color={palette.accent}
          />
          <PhraseText id={id} language={language} />
          <RehearsalAudio
            key={`${lesson.id}:${step}`}
            language={language}
            id={id}
            guideName={progress.guideName.trim() || "Mitra"}
            reduced={reduced}
          />
          <ActionButton
            title={
              (step === turns.length - 1
                ? tr(
                    "Repeat dialogue",
                    "बातचीत दोहराएँ",
                    "ಸಂಭಾಷಣೆ ಮತ್ತೆ ಅಭ್ಯಾಸ ಮಾಡಿ",
                  )
                : tr("Next line", "अगली पंक्ति", "ಮುಂದಿನ ಸಾಲು"))[language]
            }
            variant="subtle"
            style={styles.secondary}
            onPress={() => {
              setStep((value) => (value + 1) % turns.length);
              onRevealCard();
            }}
          />
        </Panel>
      )}
      <Modal
        visible={chooserOpen}
        animationType={reduced ? "none" : "fade"}
        onRequestClose={() => setChooserOpen(false)}
      >
        <SafeAreaView style={styles.pickerScreen} accessibilityViewIsModal>
          <View style={styles.pickerContent}>
            <View style={styles.pickerHeader}>
              <Text
                accessibilityRole="header"
                style={[styles.title, styles.chooserText]}
              >
                {pickLabel}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tr("Close", "बंद करें", "ಮುಚ್ಚಿ")[language]}
                onPress={() => setChooserOpen(false)}
                style={({ pressed }) => [
                  styles.node,
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="close" size={23} color={palette.accent} />
              </Pressable>
            </View>
            <View>
              <ScrollView horizontal contentContainerStyle={styles.unitChips}>
                {courseLevels.map((unit) => (
                  <Chip
                    key={unit.id}
                    label={unit.title[language]}
                    selected={unit.id === level}
                    onPress={() => setLevel(unit.id)}
                  />
                ))}
              </ScrollView>
            </View>
            <ScrollView key={level} contentContainerStyle={styles.scenarioList}>
              {lessons
                .filter((item) => item.level === level)
                .map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: item.id === lesson.id }}
                    accessibilityLabel={item.title[language]}
                    onPress={() => {
                      playLearningHaptic("selection");
                      setStep(0);
                      setChooserOpen(false);
                      onSelectLesson(item);
                      onRevealCard();
                    }}
                    style={({ pressed }) => [
                      styles.scenario,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.featureIcon}>
                      <Icon name={item.icon} size={21} color={palette.accent} />
                    </View>
                    <View style={styles.chooserText}>
                      <Text style={styles.title}>{item.title[language]}</Text>
                      <Text style={styles.body}>{item.goal[language]}</Text>
                    </View>
                    <Icon
                      name={item.id === lesson.id ? "check" : "chevron-right"}
                      size={21}
                      color={palette.accent}
                    />
                  </Pressable>
                ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
export function PhrasebookPage({
  language,
  saved,
  onToggleSave,
}: {
  language: Lang;
  saved: PhraseId[];
  onToggleSave: (id: PhraseId) => void;
}) {
  const [onlySaved, setOnlySaved] = useState(false);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [currentClip, setCurrentClip] = useState<PhraseId | null>(null);
  const [failedClip, setFailedClip] = useState<PhraseId | null>(null);
  const player = useAudioPlayer(null);
  const { playing } = useAudioPlayerStatus(player);
  const stop = useCallback(() => player.pause(), [player]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") return;
      releaseAudioPlayback(stop);
      stop();
    });
    return () => {
      releaseAudioPlayback(stop);
      subscription.remove();
    };
  }, [stop]);

  async function listen(id: PhraseId) {
    playLearningHaptic("selection");
    if (currentClip === id && playing) {
      stop();
      releaseAudioPlayback(stop);
      return;
    }
    const ownsPlayback = claimAudioPlayback(stop);
    setCurrentClip(id);
    setFailedClip(null);
    try {
      const source = referenceAudio[id] ?? phrasebookAudio[id];
      if (!source) {
        setFailedClip(id);
        releaseAudioPlayback(stop);
        return;
      }
      if (Platform.OS !== "web") {
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
        });
      }
      if (!ownsPlayback()) return;
      player.replace(source);
      player.play();
    } catch {
      if (ownsPlayback()) {
        setFailedClip(id);
        releaseAudioPlayback(stop);
      }
    }
  }

  const needle = query.trim().normalize("NFC").toLocaleLowerCase();
  const visible = (onlySaved ? saved : phraseIds).filter((id) =>
    Object.values(phrases[id]).some((text) =>
      text.normalize("NFC").toLocaleLowerCase().includes(needle),
    ),
  );

  return (
    <View style={styles.stack}>
      <PageTitle
        title={tr("Phrases", "वाक्य", "ಮಾತುಗಳು")[language]}
        subtitle={
          tr(
            "Find a Kannada phrase or revisit one you saved.",
            "कन्नड़ वाक्य खोजें या सहेजे हुए वाक्य देखें।",
            "ಕನ್ನಡದ ಮಾತು ಹುಡುಕಿ ಅಥವಾ ಉಳಿಸಿದ ಮಾತುಗಳನ್ನು ಮತ್ತೆ ನೋಡಿ.",
          )[language]
        }
      />
      <View style={[styles.search, searchFocused && styles.searchFocused]}>
        <Icon name="magnify" size={23} color={palette.accent} />
        <TextInput
          accessibilityLabel={
            tr("Search phrases", "वाक्य खोजें", "ಮಾತುಗಳನ್ನು ಹುಡುಕಿ")[language]
          }
          placeholder={
            tr(
              "Search Kannada, English or Hindi",
              "कन्नड़, अंग्रेज़ी या हिन्दी में खोजें",
              "ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಹುಡುಕಿ",
            )[language]
          }
          placeholderTextColor={palette.muted}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          autoCorrect={false}
          style={styles.searchInput}
        />
      </View>
      <View style={styles.segment}>
        <Chip
          label={tr("All phrases", "सभी वाक्य", "ಎಲ್ಲ ವಾಕ್ಯಗಳು")[language]}
          selected={!onlySaved}
          onPress={() => setOnlySaved(false)}
        />
        <Chip
          label={
            tr("Saved", "सहेजे हुए", "ಉಳಿಸಿದವು")[language] +
            " · " +
            saved.length
          }
          selected={onlySaved}
          onPress={() => setOnlySaved(true)}
        />
      </View>
      {!visible.length && (
        <Panel>
          <Text style={styles.body}>
            {
              tr(
                "No phrases here yet.",
                "यहाँ अभी कोई वाक्य नहीं है।",
                "ಇಲ್ಲಿ ಇನ್ನೂ ವಾಕ್ಯಗಳಿಲ್ಲ.",
              )[language]
            }
          </Text>
        </Panel>
      )}
      {visible.map((id) => {
        const isPlaying = currentClip === id && playing;
        const label = (
          isPlaying
            ? tr("Pause phrase", "वाक्य रोकें", "ಮಾತನ್ನು ವಿರಾಮಗೊಳಿಸಿ")
            : tr("Listen to phrase", "वाक्य सुनें", "ಮಾತನ್ನು ಕೇಳಿ")
        )[language];
        return (
          <Panel key={id} style={styles.rowPanel}>
            <View style={{ flex: 1 }}>
              <PhraseText id={id} language={language} />
              {failedClip === id && (
                <Text style={styles.body} accessibilityLiveRegion="polite">
                  {
                    tr(
                      "Couldn’t play this phrase. Try again.",
                      "वाक्य नहीं चल सका। फिर से कोशिश करें।",
                      "ಈ ಮಾತನ್ನು ಪ್ಲೇ ಮಾಡಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
                    )[language]
                  }
                </Text>
              )}
            </View>
            <View style={{ gap: 8 }}>
              <Pressable
                style={styles.node}
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${phrases[id].kn}`}
                onPress={() => void listen(id)}
              >
                <Icon
                  name={isPlaying ? "pause" : "volume-high"}
                  size={23}
                  color={palette.accent}
                />
              </Pressable>
              <SaveButton
                language={language}
                saved={saved.includes(id)}
                onPress={() => onToggleSave(id)}
              />
            </View>
          </Panel>
        );
      })}
    </View>
  );
}

export function SaveButton({
  language,
  saved,
  onPress,
}: {
  language: Lang;
  saved: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.node}
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={
        (saved
          ? tr(
              "Remove saved phrase",
              "सहेजा वाक्य हटाएँ",
              "ಉಳಿಸಿದ ವಾಕ್ಯ ತೆಗೆದುಹಾಕಿ",
            )
          : tr("Save phrase", "वाक्य सहेजें", "ವಾಕ್ಯ ಉಳಿಸಿ"))[language]
      }
      onPress={onPress}
    >
      <Icon
        name={saved ? "bookmark" : "bookmark-outline"}
        size={23}
        color={palette.accent}
      />
    </Pressable>
  );
}

export function ProfilePage({
  progress,
  onChange,
}: {
  progress: LearningProgress;
  onChange: (patch: Partial<LearningProgress>) => void;
}) {
  const { language, guideName, activity, completed, dailyGoal } = progress;
  return (
    <View style={styles.stack}>
      <PageTitle
        title={tr("Your profile", "आपकी प्रोफ़ाइल", "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್")[language]}
      />
      <View style={styles.metrics}>
        <Metric
          value={String(streakDays(activity))}
          label={tr("Day streak", "लगातार दिन", "ಸತತ ದಿನಗಳು")[language]}
          accent={palette.accent}
        />
        <Metric
          value={String(completed.length * 20)}
          label="XP"
          accent={palette.accent}
        />
      </View>
      <Panel style={styles.guidePanel}>
        <View style={styles.guideIcon}>
          <GuideAvatar size={72} />
        </View>
        <View style={styles.chooserText}>
          <Eyebrow>
            {
              tr(
                "Your guide’s name",
                "आपके साथी का नाम",
                "ನಿಮ್ಮ ಸಂಗಾತಿಯ ಹೆಸರು",
              )[language]
            }
          </Eyebrow>
          <TextInput
            value={guideName}
            onChangeText={(name) => onChange({ guideName: name })}
            maxLength={18}
            accessibilityLabel={
              tr("Guide name", "साथी का नाम", "ಸಂಗಾತಿಯ ಹೆಸರು")[language]
            }
            placeholder="Mitra"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
        </View>
      </Panel>
      <Panel style={{ gap: 10 }}>
        <Eyebrow>
          {
            tr("Learn through", "इस भाषा में सीखें", "ಈ ಭಾಷೆಯಲ್ಲಿ ಕಲಿಯಿರಿ")[
              language
            ]
          }
        </Eyebrow>
        <LanguagePicker
          value={language}
          onChange={(value) => onChange({ language: value })}
        />
      </Panel>
      <Panel style={{ gap: 10 }}>
        <Eyebrow>
          {tr("Daily minutes", "रोज़ के मिनट", "ದಿನದ ನಿಮಿಷಗಳು")[language]}
        </Eyebrow>
        <View style={styles.chips}>
          {[5, 10, 15, 20, 25, 30].map((goal) => (
            <Chip
              key={goal}
              label={String(goal)}
              selected={goal === dailyGoal}
              onPress={() => onChange({ dailyGoal: goal })}
            />
          ))}
        </View>
      </Panel>
    </View>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        if (!selected) playLearningHaptic("selection");
        onPress();
      }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selectedChip,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={{
          color: selected ? palette.onAccent : palette.ink,
          fontWeight: "700",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  segment: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    padding: 4,
    alignSelf: "flex-start",
    backgroundColor: palette.surfaceDeep,
    borderRadius: 23,
  },
  chooserRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    minHeight: 48,
    borderBottomWidth: 1,
    borderColor: palette.line,
    paddingBottom: 11,
  },
  chooserText: { flex: 1, gap: 4 },
  pickerScreen: { flex: 1, backgroundColor: palette.paper },
  pickerContent: {
    flex: 1,
    width: "100%",
    maxWidth: 530,
    alignSelf: "center",
    padding: 18,
    gap: 14,
  },
  pickerHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  scenarioList: { gap: 9, paddingBottom: 12 },
  scenario: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  featureIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: palette.surfaceDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  unitChips: { gap: 7, paddingVertical: 1 },
  rehearsal: { gap: 12 },
  turnHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  counter: { color: palette.accent, fontSize: 13, fontWeight: "800" },
  secondary: { borderWidth: 1, borderColor: palette.line },
  guidePanel: { flexDirection: "row", alignItems: "center", gap: 14 },
  guideIcon: {
    borderRadius: 21,
    backgroundColor: palette.surfaceDeep,
    padding: 3,
  },
  metrics: { flexDirection: "row", gap: 10 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.surface,
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 17,
    paddingHorizontal: 13,
    gap: 9,
  },
  searchFocused: { borderColor: palette.accent },
  searchInput: {
    flex: 1,
    minHeight: 51,
    color: palette.ink,
    fontSize: 15,
    outlineWidth: 0,
  },
  pressed: { opacity: 0.78 },
  selectedChip: {
    backgroundColor: palette.accent,
    borderColor: palette.accent,
  },
  body: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  title: { color: palette.ink, fontSize: 20, fontWeight: "800" },
  rowPanel: { flexDirection: "row", alignItems: "center", gap: 12 },
  node: {
    width: 46,
    height: 46,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: palette.surfaceDeep,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  input: {
    minHeight: 49,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 13,
    color: palette.ink,
    backgroundColor: palette.surface,
    fontSize: 15,
  },
});
