import { useEffect, useRef, useState } from "react";
import { playLearningHaptic } from "@/lib/learning-haptics";
import {
  Animated,
  AppState,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { answerHints } from "@/content/coach-hints";
import { SampleReply, SpokenReplyCard } from "@/components/spoken-reply";
import { pilotConversations } from "@/content/pilot-conversations";
import { kannadaSpeech } from "@/modules/kannada-speech";
import { MitraSpeech } from "@/components/mitra-speech";
import { MitraCelebration, MitraCue } from "@/components/mitra-cue";
import { GuideAvatar } from "@/components/guide-avatar";
import { stopAudioPlayback } from "@/lib/audio-focus";
import { SaveButton } from "@/components/other-pages";
import {
  ActionButton,
  Eyebrow,
  PageTitle,
  Panel,
  PhraseText,
  ProgressBar,
  palette,
} from "@/components/orbit-ui";
import {
  phrases,
  tr,
  type Lang,
  type Lesson,
  type PhraseId,
} from "@/content/conversations";

export function ConversationLesson({
  lesson,
  language,
  reduced,
  saved,
  guideName,
  onSave,
  onMistake,
  onFinish,
  onClose,
}: {
  lesson: Lesson;
  language: Lang;
  reduced: boolean;
  saved: PhraseId[];
  guideName: string;
  onSave: (id: PhraseId) => void;
  onMistake: (id: PhraseId) => void;
  onFinish: (minutes: number, practiced: readonly PhraseId[]) => void;
  onClose: () => void;
}) {
  const [hintOpen, setHintOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [useChoices, setUseChoices] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [choice, setChoice] = useState<PhraseId | null>(null);
  const [acceptedAnswer, setAcceptedAnswer] = useState<PhraseId | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "retry" | null>(null);
  const [complete, setComplete] = useState(false);
  const earlierSteps = useRef(
    new Map<
      number,
      {
        hintOpen: boolean;
        useChoices: boolean;
        transcript: string;
        choice: PhraseId | null;
        acceptedAnswer: PhraseId | null;
        feedback: "correct" | "retry" | null;
      }
    >(),
  );
  const elapsed = useRef(0);
  const activeSince = useRef<number | null>(null);
  const credited = useRef(false);
  const practiced = useRef(new Set<PhraseId>());
  const [motion] = useState(() => new Animated.Value(1));
  const rounds = pilotConversations[lesson.id];
  const round = rounds?.[step - 1];
  const totalSteps = rounds ? rounds.length + 1 : lesson.turns.length;
  const isReply = rounds ? step > 0 : step === lesson.turns.length - 1;
  const spokenReply = round?.reply;
  const answer = spokenReply?.answer ?? lesson.turns[2];
  const choices = round?.choices ?? lesson.choices;
  const voiceAvailable = Boolean(spokenReply && kannadaSpeech?.isAvailable());
  const showSpeech = voiceAvailable && !useChoices;
  const hint = round?.cue ?? answerHints[answer] ?? lesson.note;
  const id = acceptedAnswer ?? (isReply ? answer : lesson.turns[step]);
  const followUp = acceptedAnswer && round?.followUps?.[acceptedAnswer];
  const situationCue = round?.cue ?? (lesson.recap ? lesson.goal : undefined);
  const cue = situationCue ?? phrases[answer];
  const primaryCue = cue[situationCue || language === "hi" ? language : "en"];
  const secondaryCue = cue[language === "hi" ? "en" : "hi"];

  useEffect(() => {
    if (reduced) {
      motion.setValue(1);
      return;
    }
    motion.setValue(0);
    const animation = Animated.spring(motion, {
      toValue: 1,
      stiffness: 140,
      damping: 17,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [motion, step, complete, reduced]);

  useEffect(() => {
    if (complete) return;
    activeSince.current = Date.now();
    const subscription = AppState.addEventListener("change", (state) => {
      if (activeSince.current !== null) {
        elapsed.current += Date.now() - activeSince.current;
      }
      activeSince.current = state === "active" ? Date.now() : null;
    });
    return () => subscription.remove();
  }, [complete]);

  const advance = () => {
    if (!isReply || feedback === "correct") {
      practiced.current.add(id);
      if (spokenReply) practiced.current.add(spokenReply.question);
      if (followUp) practiced.current.add(followUp);
    }
    if (!isReply || (feedback === "correct" && step < totalSteps - 1)) {
      playLearningHaptic("selection");
      earlierSteps.current.set(step, {
        hintOpen,
        useChoices,
        transcript,
        choice,
        acceptedAnswer,
        feedback,
      });
      stopAudioPlayback();
      setHintOpen(false);
      setTranscript("");
      setChoice(null);
      setAcceptedAnswer(null);
      setFeedback(null);
      setStep(step + 1);
      return;
    }
    if (feedback === "correct") {
      if (credited.current) return;
      credited.current = true;
      playLearningHaptic("success");
      setComplete(true);
      const current =
        activeSince.current === null ? 0 : Date.now() - activeSince.current;
      onFinish((elapsed.current + current) / 60000, [...practiced.current]);
      return;
    }
    if (!choice) return;
    const correct =
      choice === answer ||
      Boolean(
        spokenReply?.alternatives?.some((intent) => intent.answer === choice),
      );
    setFeedback(correct ? "correct" : "retry");
    if (correct) setAcceptedAnswer(choice);
    else onMistake(answer);
    playLearningHaptic(correct ? "success" : "retry");
  };

  const goBack = () => {
    playLearningHaptic("selection");
    const previous = complete ? undefined : earlierSteps.current.get(step - 1);
    if (!previous) {
      onClose();
      return;
    }
    stopAudioPlayback();
    setHintOpen(previous.hintOpen);
    setUseChoices(previous.useChoices);
    setTranscript(previous.transcript);
    setChoice(previous.choice);
    setAcceptedAnswer(previous.acceptedAnswer);
    setFeedback(previous.feedback);
    setStep(step - 1);
  };

  const title = complete
    ? lesson.title
    : feedback === "correct"
      ? tr("Your reply", "आपका जवाब", "ನಿಮ್ಮ ಉತ್ತರ")
      : isReply
        ? showSpeech
          ? tr("Reply to Mitra", "मित्र को जवाब दें", "ಮಿತ್ರನಿಗೆ ಉತ್ತರಿಸಿ")
          : tr(
              "Choose the Kannada reply",
              "कन्नड़ जवाब चुनें",
              "ಕನ್ನಡ ಉತ್ತರ ಆಯ್ಕೆಮಾಡಿ",
            )
        : step === 0
          ? tr("Say the first line", "पहली पंक्ति बोलें", "ಮೊದಲ ಸಾಲು ಹೇಳಿ")
          : tr("Keep it going", "बात आगे बढ़ाएँ", "ಮಾತು ಮುಂದುವರಿಸಿ");

  return (
    <Modal
      visible
      animationType={reduced ? "none" : "slide"}
      onRequestClose={goBack}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: palette.paper }}>
        <View style={styles.shell}>
          <View style={styles.top}>
            {step > 0 && !complete && (
              <Pressable
                style={styles.close}
                accessibilityRole="button"
                accessibilityLabel={
                  tr("Previous step", "पिछला चरण", "ಹಿಂದಿನ ಹಂತ")[language]
                }
                onPress={goBack}
              >
                <Icon name="arrow-left" size={23} color={palette.accent} />
              </Pressable>
            )}
            <View style={{ flex: 1 }}>
              <ProgressBar
                value={complete ? 100 : (step * 100) / totalSteps}
                color={palette.accent}
              />
            </View>
            <Text style={{ color: palette.muted }}>
              {complete ? "✓" : step + 1 + " / " + totalSteps}
            </Text>
            <Pressable
              style={styles.close}
              accessibilityRole="button"
              accessibilityLabel={
                tr("Close lesson", "पाठ बंद करें", "ಪಾಠ ಮುಚ್ಚಿ")[language]
              }
              onPress={() => {
                playLearningHaptic("selection");
                onClose();
              }}
            >
              <Icon name="close" size={23} color={palette.ink} />
            </Pressable>
          </View>
          <ScrollView
            key={complete ? "done" : step}
            contentContainerStyle={{ paddingVertical: 15 }}
          >
            <Animated.View
              style={[
                { gap: 13 },
                !reduced && {
                  transform: [
                    { perspective: 750 },
                    {
                      rotateX: motion.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["14deg", "0deg"],
                      }),
                    },
                    {
                      translateY: motion.interpolate({
                        inputRange: [0, 1],
                        outputRange: [18, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <PageTitle
                eyebrow={
                  (complete
                    ? tr(
                        "Conversation complete",
                        "बातचीत पूरी",
                        "ಸಂಭಾಷಣೆ ಪೂರ್ಣ",
                      )
                    : lesson.title)[language]
                }
                title={title[language]}
              />
              {complete ? (
                <>
                  <MitraCelebration reduced={reduced} />
                  <Panel>
                    <PhraseText id={id} language={language} />
                    <MitraSpeech id={id} language={language} />
                  </Panel>
                </>
              ) : !isReply || feedback === "correct" ? (
                <>
                  {(feedback === "correct" || step === 0) && (
                    <MitraCue
                      name={guideName}
                      reduced={reduced}
                      mood={feedback === "correct" ? "success" : "ready"}
                      message={
                        (feedback === "correct"
                          ? tr(
                              "That’s the reply.",
                              "यही सही जवाब है।",
                              "ಇದೇ ಸರಿಯಾದ ಉತ್ತರ.",
                            )
                          : tr(
                              "Listen first. Then say the line with me.",
                              "पहले सुनें। फिर मेरे साथ बोलें।",
                              "ಮೊದಲು ಕೇಳಿ. ನಂತರ ನನ್ನ ಜೊತೆ ಹೇಳಿ.",
                            ))[language]
                      }
                    />
                  )}
                  <Panel
                    style={{
                      backgroundColor: palette.surfaceDeep,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <PhraseText id={id} language={language} />
                      <MitraSpeech id={id} language={language} />
                    </View>
                    <SaveButton
                      language={language}
                      saved={saved.includes(id)}
                      onPress={() => onSave(id)}
                    />
                  </Panel>
                  {step === 0 && (
                    <Panel style={{ gap: 8 }}>
                      <Eyebrow>
                        {
                          tr(
                            "In this situation",
                            "इस स्थिति में",
                            "ಈ ಸನ್ನಿವೇಶದಲ್ಲಿ",
                          )[language]
                        }
                      </Eyebrow>
                      <Text style={styles.body}>{lesson.note[language]}</Text>
                      {language !== "hi" && (
                        <Text style={styles.body}>{lesson.note.hi}</Text>
                      )}
                    </Panel>
                  )}
                  {!rounds && step === 1 && !lesson.recap && (
                    <SampleReply id={answer} language={language} />
                  )}
                  {transcript && (
                    <Panel style={{ gap: 6 }}>
                      <Eyebrow>
                        {
                          tr("Mitra heard", "मित्र ने सुना", "ಮಿತ್ರ ಕೇಳಿದ್ದು")[
                            language
                          ]
                        }
                      </Eyebrow>
                      <Text style={styles.prompt}>{transcript}</Text>
                    </Panel>
                  )}
                  {followUp && (
                    <Panel
                      style={{ gap: 6, backgroundColor: palette.surfaceDeep }}
                    >
                      <Eyebrow>{guideName}</Eyebrow>
                      <PhraseText id={followUp} language={language} />
                      <MitraSpeech id={followUp} language={language} />
                    </Panel>
                  )}
                </>
              ) : showSpeech && spokenReply ? (
                <>
                  <Panel style={{ gap: 5 }}>
                    <Eyebrow>
                      {
                        (round?.cue
                          ? tr("Your turn", "आपकी बारी", "ನಿಮ್ಮ ಸರದಿ")
                          : tr(
                              "Say a reply that means",
                              "इस अर्थ वाला जवाब बोलें",
                              "ಈ ಅರ್ಥದ ಉತ್ತರ ಹೇಳಿ",
                            ))[language]
                      }
                    </Eyebrow>
                    <Text style={styles.prompt}>{primaryCue}</Text>
                    <Text style={styles.body}>{secondaryCue}</Text>
                  </Panel>
                  <SpokenReplyCard
                    reply={spokenReply}
                    language={language}
                    guideName={guideName}
                    reduced={reduced}
                    onAccepted={(heard, matchedAnswer) => {
                      setTranscript(heard);
                      setAcceptedAnswer(matchedAnswer);
                      setFeedback("correct");
                      playLearningHaptic("success");
                    }}
                    onChooseInstead={() => {
                      playLearningHaptic("selection");
                      setUseChoices(true);
                    }}
                    onIncorrect={() => {
                      playLearningHaptic("retry");
                      onMistake(answer);
                    }}
                  />
                </>
              ) : (
                <>
                  {spokenReply && (
                    <Panel
                      style={{ gap: 6, backgroundColor: palette.surfaceDeep }}
                    >
                      <Eyebrow>{guideName}</Eyebrow>
                      <PhraseText
                        id={spokenReply.question}
                        language={language}
                      />
                      <MitraSpeech
                        id={spokenReply.question}
                        language={language}
                      />
                    </Panel>
                  )}
                  {spokenReply && (
                    <SampleReply id={spokenReply.answer} language={language} />
                  )}
                  {voiceAvailable && (
                    <ActionButton
                      title={
                        tr(
                          "Use your voice",
                          "बोलकर जवाब दें",
                          "ಮಾತಿನಲ್ಲಿ ಉತ್ತರಿಸಿ",
                        )[language]
                      }
                      onPress={() => {
                        playLearningHaptic("selection");
                        setChoice(null);
                        setFeedback(null);
                        setUseChoices(false);
                      }}
                      icon="microphone-outline"
                      variant="subtle"
                    />
                  )}
                  <Panel style={{ gap: 5 }}>
                    <Text style={styles.body}>
                      {
                        (lesson.recap || round?.cue
                          ? tr(
                              "Complete the exchange",
                              "बातचीत पूरी करें",
                              "ಮಾತುಕತೆ ಪೂರ್ಣಗೊಳಿಸಿ",
                            )
                          : tr(
                              "Find the reply that means",
                              "इस अर्थ वाला जवाब चुनें",
                              "ಈ ಅರ್ಥದ ಉತ್ತರ ಹುಡುಕಿ",
                            ))[language]
                      }
                    </Text>
                    <Text style={styles.prompt}>{primaryCue}</Text>
                    <Text style={styles.body}>{secondaryCue}</Text>
                  </Panel>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: hintOpen }}
                    onPress={() => {
                      playLearningHaptic("selection");
                      setHintOpen((open) => !open);
                    }}
                    style={({ pressed }) => [
                      styles.coachHint,
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <GuideAvatar size={43} />
                    <Text
                      style={{
                        color: palette.accent,
                        fontSize: 14,
                        fontWeight: "800",
                        flex: 1,
                      }}
                    >
                      {guideName} ·{" "}
                      {
                        (hintOpen
                          ? tr("Hide hint", "संकेत छिपाएँ", "ಸುಳಿವು ಮರೆಮಾಡಿ")
                          : tr("Get a hint", "संकेत लें", "ಸುಳಿವು ಪಡೆಯಿರಿ"))[
                          language
                        ]
                      }
                    </Text>
                    <Icon
                      name={hintOpen ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={palette.accent}
                    />
                  </Pressable>
                  {hintOpen && (
                    <Panel
                      style={{ gap: 6, backgroundColor: palette.surfaceDeep }}
                    >
                      <Text style={styles.body}>{hint[language]}</Text>
                      {language !== "hi" && (
                        <Text style={styles.body}>{hint.hi}</Text>
                      )}
                      {!spokenReply && (
                        <SampleReply id={answer} language={language} />
                      )}
                    </Panel>
                  )}
                  {choices.map((option) => (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected: choice === option }}
                      onPress={() => {
                        if (choice !== option) playLearningHaptic("selection");
                        setChoice(option);
                        setFeedback(null);
                      }}
                      style={[
                        styles.option,
                        choice === option && {
                          borderColor: palette.accent,
                          backgroundColor: palette.surfaceDeep,
                        },
                      ]}
                    >
                      <Text style={styles.prompt}>{phrases[option].kn}</Text>
                      <Text style={styles.body}>{phrases[option].latin}</Text>
                    </Pressable>
                  ))}
                  {feedback === "retry" && (
                    <MitraCue
                      name={guideName}
                      reduced={reduced}
                      mood="retry"
                      message={
                        tr(
                          "Try another line. I’ve saved this one for review.",
                          "दूसरा जवाब चुनें। यह वाक्य दोहराने के लिए सहेजा गया है।",
                          "ಇನ್ನೊಂದು ಉತ್ತರ ಪ್ರಯತ್ನಿಸಿ. ಈ ವಾಕ್ಯವನ್ನು ಪುನರಭ್ಯಾಸಕ್ಕೆ ಉಳಿಸಿದ್ದೇನೆ.",
                        )[language]
                      }
                    />
                  )}
                </>
              )}
            </Animated.View>
          </ScrollView>
          {!isReply || choice || complete || feedback === "correct" ? (
            <ActionButton
              title={
                (complete
                  ? tr("Done", "हो गया", "ಮುಗಿಯಿತು")
                  : isReply && feedback !== "correct"
                    ? tr("Check answer", "जवाब जाँचें", "ಉತ್ತರ ಪರಿಶೀಲಿಸಿ")
                    : tr("Continue", "आगे बढ़ें", "ಮುಂದುವರಿಸಿ"))[language]
              }
              onPress={complete ? onClose : advance}
              variant="primary"
            />
          ) : showSpeech ? null : (
            <Text style={[styles.body, { textAlign: "center", padding: 10 }]}>
              {
                tr(
                  "Select a reply to continue.",
                  "आगे बढ़ने के लिए जवाब चुनें।",
                  "ಮುಂದುವರಿಯಲು ಉತ್ತರ ಆಯ್ಕೆಮಾಡಿ.",
                )[language]
              }
            </Text>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 510,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  top: { flexDirection: "row", gap: 12, alignItems: "center" },
  close: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: palette.surfaceDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  coachHint: {
    minHeight: 49,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: palette.surfaceDeep,
    borderRadius: 16,
  },
  option: {
    padding: 15,
    borderRadius: 17,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 4,
  },
  prompt: { color: palette.ink, fontSize: 19, fontWeight: "700" },
  body: { color: palette.muted, fontSize: 15, lineHeight: 22 },
});
