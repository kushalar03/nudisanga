import { useEffect, useState } from "react";
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { MitraSpeech } from "@/components/mitra-speech";
import { GuideAvatar } from "@/components/guide-avatar";
import {
  ActionButton,
  Eyebrow,
  Panel,
  PhraseText,
  palette,
} from "@/components/orbit-ui";
import {
  tr,
  type Lang,
  type Lesson,
  type PhraseId,
} from "@/content/conversations";

export function CoachSheet({
  name,
  lesson,
  language,
  reduced,
  review,
  onClose,
  onPractice,
}: {
  name: string;
  lesson: Lesson;
  language: Lang;
  reduced: boolean;
  review: PhraseId[];
  onClose: () => void;
  onPractice: () => void;
}) {
  const [slide] = useState(() => new Animated.Value(reduced ? 1 : 0));
  const insets = useSafeAreaInsets();
  const phrase = review[0] ?? "repeat";
  const title = review.length
    ? tr("A line to try again", "यह वाक्य फिर बोलें", "ಈ ಮಾತನ್ನು ಮತ್ತೆ ಹೇಳಿ")
    : tr("When you miss a word", "जब कोई शब्द छूट जाए", "ಒಂದು ಪದ ತಪ್ಪಿದಾಗ");

  useEffect(() => {
    if (reduced) {
      slide.setValue(1);
      return;
    }
    const animation = Animated.spring(slide, {
      toValue: 1,
      stiffness: 210,
      damping: 24,
      mass: 0.78,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [slide, reduced]);

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16),
              transform: [
                {
                  translateY: slide.interpolate({
                    inputRange: [0, 1],
                    outputRange: [55, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <ScrollView bounces={false} contentContainerStyle={{ gap: 14 }}>
            <View style={styles.header}>
              <GuideAvatar size={72} />
              <View style={{ flex: 1 }}>
                <Eyebrow>
                  {
                    tr("Conversation coach", "बातचीत का साथी", "ಮಾತಿನ ಸಂಗಾತಿ")[
                      language
                    ]
                  }
                </Eyebrow>
                <Text numberOfLines={1} style={styles.name}>
                  {name}
                </Text>
              </View>
              <Pressable
                style={styles.close}
                accessibilityRole="button"
                accessibilityLabel={
                  tr(
                    "Close coach",
                    "साथी की झलक बंद करें",
                    "ಸಂಗಾತಿಯ ಪರದೆ ಮುಚ್ಚಿ",
                  )[language]
                }
                onPress={onClose}
              >
                <Icon name="close" size={22} color={palette.ink} />
              </Pressable>
            </View>
            <Panel style={{ gap: 6, backgroundColor: palette.surfaceDeep }}>
              <Eyebrow>{lesson.title[language]}</Eyebrow>
              <Text style={styles.body}>{lesson.note[language]}</Text>
              {language !== "hi" && (
                <Text style={styles.body}>{lesson.note.hi}</Text>
              )}
            </Panel>
            <Panel style={{ gap: 9 }}>
              <Eyebrow>{title[language]}</Eyebrow>
              <PhraseText id={phrase} language={language} />
              <MitraSpeech id={phrase} language={language} />
            </Panel>
            <ActionButton
              title={
                tr(
                  "Rehearse this conversation",
                  "इस बातचीत का अभ्यास करें",
                  "ಈ ಮಾತುಕತೆಯನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ",
                )[language]
              }
              variant="primary"
              icon="microphone-outline"
              onPress={onPractice}
            />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#231B3D80",
  },
  sheet: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 530,
    maxHeight: "88%",
    backgroundColor: palette.paper,
    padding: 18,
    borderTopLeftRadius: 29,
    borderTopRightRadius: 29,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  name: { color: palette.ink, fontSize: 25, fontWeight: "800", marginTop: 4 },
  body: { color: palette.text, lineHeight: 21, fontSize: 14 },
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: palette.surfaceDeep,
  },
});
