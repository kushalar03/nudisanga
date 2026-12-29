import { useEffect, useState } from "react";
import { AppState, Text, View } from "react-native";
import {
  ActionButton,
  Eyebrow,
  Panel,
  PhraseText,
  palette,
} from "@/components/orbit-ui";
import { MitraSpeech } from "@/components/mitra-speech";
import { phrases, tr, type Lang, type PhraseId } from "@/content/conversations";
import {
  dayKey,
  dueReviewPhrases,
  type LearningProgress,
} from "@/lib/learning-progress";

export function DueReview({
  progress,
  language,
  onReview,
}: {
  progress: Pick<LearningProgress, "review" | "reviewSchedule">;
  language: Lang;
  onReview: (id: PhraseId, recalled: boolean) => void;
}) {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const refresh = () => setToday(dayKey());
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const due = dueReviewPhrases(progress, today);

  return (
    <Panel style={{ gap: 12, backgroundColor: palette.surfaceDeep }}>
      <Eyebrow>{tr("Review", "दोहराएँ", "ಪುನರಭ್ಯಾಸ")[language]}</Eyebrow>
      {due.length ? (
        <>
          <Text style={{ color: palette.ink, fontSize: 18, fontWeight: "800" }}>
            {language === "hi"
              ? `आज ${due.length} वाक्य दोहराएँ`
              : language === "kn"
                ? `ಇಂದು ${due.length} ವಾಕ್ಯಗಳ ಪುನರಭ್ಯಾಸ`
                : `${due.length} ${due.length === 1 ? "phrase" : "phrases"} due`}
          </Text>
          <ReviewCard
            key={due[0]}
            id={due[0]}
            language={language}
            onReview={onReview}
          />
        </>
      ) : (
        <Text style={{ color: palette.ink }}>
          {
            tr(
              "You’re caught up for today.",
              "आज का दोहराव पूरा है।",
              "ಇಂದಿನ ಪುನರಭ್ಯಾಸ ಮುಗಿದಿದೆ.",
            )[language]
          }
        </Text>
      )}
    </Panel>
  );
}

function ReviewCard({
  id,
  language,
  onReview,
}: {
  id: PhraseId;
  language: Lang;
  onReview: (id: PhraseId, recalled: boolean) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const phrase = phrases[id];

  function grade(recalled: boolean) {
    setRevealed(false);
    onReview(id, recalled);
  }

  return revealed ? (
    <View style={{ gap: 10 }}>
      <PhraseText id={id} language={language} />
      <MitraSpeech id={id} language={language} />
      <ActionButton
        title={tr("Got it", "याद था", "ನೆನಪಿತ್ತು")[language]}
        icon="check"
        onPress={() => grade(true)}
      />
      <ActionButton
        title={
          tr("Again today", "आज फिर दोहराएँ", "ಇಂದೇ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ")[language]
        }
        icon="repeat"
        variant="subtle"
        onPress={() => grade(false)}
      />
    </View>
  ) : (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.muted }}>
        {
          tr(
            "Try saying this in Kannada.",
            "इसे कन्नड़ में बोलकर देखें।",
            "ಇದನ್ನು ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ ನೋಡಿ.",
          )[language]
        }
      </Text>
      <Text style={{ color: palette.ink, fontSize: 17, fontWeight: "700" }}>
        {phrase[language === "hi" ? "hi" : "en"]}
      </Text>
      <Text style={{ color: palette.muted }}>
        {phrase[language === "hi" ? "en" : "hi"]}
      </Text>
      <ActionButton
        title={
          tr("Show Kannada", "कन्नड़ दिखाएँ", "ಕನ್ನಡ ಉತ್ತರ ನೋಡಿ")[language]
        }
        onPress={() => setRevealed(true)}
      />
    </View>
  );
}
