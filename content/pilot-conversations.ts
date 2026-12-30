import {
  tr,
  type Lesson,
  type Localized,
  type PhraseId,
} from "./conversations";
import { spokenReplies, type SpokenReply } from "./spoken-replies";

export type ConversationRound = {
  reply: SpokenReply;
  choices: readonly PhraseId[];
  cue?: Localized;
  followUps?: Partial<Record<PhraseId, PhraseId>>;
};

export const pilotConversations: Readonly<
  Partial<Record<string, readonly ConversationRound[]>>
> = {
  hello: [
    { reply: spokenReplies.hello, choices: ["tea", "fine", "repeat"] },
    {
      reply: {
        question: "hometown-partner",
        answer: "fromBengaluru",
        variants: [
          "ಬೆಂಗಳೂರಿಂದ",
          "ಬೆಂಗಳೂರಿನಿಂದ",
          "ನಾನು ಬೆಂಗಳೂರಿನಿಂದ ಬಂದಿದ್ದೇನೆ",
          "ನಾನು ಬೆಂಗಳೂರಿನವನು",
          "ನಾನು ಬೆಂಗಳೂರಿನವಳು",
          "ಬೆಂಗಳೂರಿನಿಂದ ಬಂದಿದ್ದೇನೆ",
          "ಬೆಂಗಳೂರಿಂದ ಬಂದಿದ್ದೀನಿ",
        ],
      },
      choices: ["fromBengaluru", "fine", "meToo"],
    },
    {
      reply: {
        question: "hometown-opening",
        answer: "meToo",
        variants: [
          "ನನಗೂ ಖುಷಿಯಾಯಿತು",
          "ನನಗೂ ಖುಷಿ ಆಯಿತು",
          "ನನಗೂ ಸಂತೋಷ ಆಯಿತು",
          "ನನಗೂ ತುಂಬಾ ಖುಷಿಯಾಯಿತು",
          "ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಿ ನನಗೂ ಖುಷಿಯಾಯಿತು",
        ],
      },
      choices: ["fromBengaluru", "repeat", "meToo"],
    },
  ],
  introductions: [
    {
      reply: {
        question: "introductions-partner",
        answer: "introductions-reply",
        variants: [
          "ನನ್ನ ಹೆಸರು ಆಶಾ",
          "ನಾನು ಆಶಾ",
          "ನಮಸ್ಕಾರ ನನ್ನ ಹೆಸರು ಆಶಾ",
          "ನನ್ನ ಹೆಸರು ಆಶಾ ನಿಮ್ಮ ಹೆಸರು ಏನು",
          "ನಾನು ಆಶಾ ನಿಮ್ಮ ಹೆಸರೇನು",
        ],
      },
      cue: tr(
        "Say your name is Asha. You can ask their name back.",
        "बताएँ कि आपका नाम आशा है। आप उनका नाम भी पूछ सकते हैं।",
        "ನಿಮ್ಮ ಹೆಸರು ಆಶಾ ಎಂದು ಹೇಳಿ. ಬೇಕಾದರೆ ಅವರ ಹೆಸರನ್ನೂ ಕೇಳಿ.",
      ),
      choices: ["fromBengaluru", "introductions-reply", "fine"],
      followUps: { "introductions-reply": "mitraIntroducesRavi" },
    },
    {
      reply: spokenReplies.hello,
      choices: ["fine", "meToo", "introductions-reply"],
    },
    {
      reply: {
        question: "hometown-opening",
        answer: "meToo",
        variants: [
          "ನನಗೂ ಖುಷಿಯಾಯಿತು",
          "ನನಗೂ ಖುಷಿ ಆಯಿತು",
          "ನನಗೂ ಸಂತೋಷ ಆಯಿತು",
          "ನನಗೂ ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಿ ಖುಷಿಯಾಯಿತು",
        ],
      },
      choices: ["fromBengaluru", "fine", "meToo"],
    },
  ],
  hometown: [
    {
      reply: {
        question: "hometown-partner",
        answer: "hometown-reply",
        variants: [
          "ಮೈಸೂರಿನಿಂದ",
          "ಮೈಸೂರಿಂದ",
          "ಮೈಸೂರಿನಿಂದ ಬಂದಿದ್ದೇನೆ",
          "ನಾನು ಮೈಸೂರಿಂದ ಬಂದಿದ್ದೇನೆ",
          "ನಾನು ಮೈಸೂರಿನವನು",
          "ನಾನು ಮೈಸೂರಿನವಳು",
        ],
      },
      choices: ["fromBengaluru", "hometown-reply", "hometown-now-reply"],
    },
    {
      reply: {
        question: "hometown-now-question",
        answer: "hometown-now-reply",
        variants: [
          "ಬೆಂಗಳೂರಿನಲ್ಲಿ",
          "ಬೆಂಗಳೂರಲ್ಲಿ",
          "ಈಗ ಬೆಂಗಳೂರಿನಲ್ಲಿ",
          "ನಾನು ಈಗ ಬೆಂಗಳೂರಲ್ಲಿ ಇದ್ದೇನೆ",
          "ಬೆಂಗಳೂರಿನಲ್ಲಿ ವಾಸ ಮಾಡುತ್ತೇನೆ",
          "ಈಗ ಬೆಂಗಳೂರಲ್ಲಿ ವಾಸ ಮಾಡ್ತೀನಿ",
          "ನಾನು ಬೆಂಗಳೂರಿನಲ್ಲಿ ವಾಸಿಸುತ್ತೇನೆ",
        ],
      },
      choices: ["hometown-now-reply", "hometown-reply", "fine"],
    },
    {
      reply: {
        question: "hometown-mysuru-question",
        answer: "hometown-mysuru-reply",
        variants: [
          "ಚೆನ್ನಾಗಿದೆ",
          "ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ",
          "ಮೈಸೂರು ಚೆನ್ನಾಗಿದೆ",
          "ಮೈಸೂರು ಬಹಳ ಚೆನ್ನಾಗಿದೆ",
          "ಮೈಸೂರು ತುಂಬ ಚನ್ನಾಗಿದೆ",
        ],
      },
      choices: ["fine", "hometown-reply", "hometown-mysuru-reply"],
    },
  ],
  tea: [
    {
      reply: {
        ...spokenReplies.tea,
        variants: [
          ...spokenReplies.tea.variants,
          "ಸಕ್ಕರೆ ಹಾಕಬೇಡಿ",
          "ಇಲ್ಲ ಧನ್ಯವಾದಗಳು",
        ],
        alternatives: [
          {
            answer: "yesSugar",
            variants: [
              "ಹೌದು",
              "ಬೇಕು",
              "ಸಕ್ಕರೆ ಬೇಕು",
              "ನನಗೆ ಸಕ್ಕರೆ ಬೇಕು",
              "ಸಕ್ಕರೆ ಹಾಕಿ",
              "ಹೌದು ಸಕ್ಕರೆ ಬೇಕು",
              "ಹೌದು ಹಾಕಿ",
              "ಸ್ವಲ್ಪ ಸಕ್ಕರೆ ಹಾಕಿ",
            ],
          },
        ],
      },
      cue: tr(
        "Ask for sugar or politely decline it.",
        "चीनी माँगें या विनम्रता से मना करें।",
        "ಸಕ್ಕರೆ ಹಾಕಲು ಕೇಳಿ ಅಥವಾ ವಿನಯದಿಂದ ಬೇಡ ಎಂದು ಹೇಳಿ.",
      ),
      choices: ["noThanks", "yesSugar", "bus"],
      followUps: { noThanks: "withoutSugar", yesSugar: "withSugar" },
    },
    {
      reply: {
        question: "ask-for-bill-partner",
        answer: "glassWater",
        variants: [
          "ನೀರು ಕೊಡಿ",
          "ನೀರು ಬೇಕು",
          "ಒಂದು ಗ್ಲಾಸ್ ನೀರು ಕೊಡಿ",
          "ಒಂದು ಗ್ಲಾಸು ನೀರು ಕೊಡಿ",
          "ಒಂದು ಲೋಟ ನೀರು ಬೇಕು",
          "ಸ್ವಲ್ಪ ನೀರು ಕೊಡಿ",
          "ನನಗೆ ನೀರು ಕೊಡಿ",
        ],
      },
      choices: ["price", "glassWater", "tea"],
    },
    {
      reply: {
        question: "twentyRupees",
        answer: "hereThanks",
        variants: [
          "ಇಗೋ ತೆಗೆದುಕೊಳ್ಳಿ",
          "ಇಗೋ ತಗೊಳ್ಳಿ",
          "ಇಗೋ ಧನ್ಯವಾದ",
          "ಇಗೋ ಧನ್ಯವಾದಗಳು",
          "ಇಪ್ಪತ್ತು ರೂಪಾಯಿ ತೆಗೆದುಕೊಳ್ಳಿ",
          "ತಗೊಳ್ಳಿ ಧನ್ಯವಾದಗಳು",
          "ತೆಗೆದುಕೊಳ್ಳಿ ಧನ್ಯವಾದಗಳು",
          "ಇಗೋ ಇಪ್ಪತ್ತು ರೂಪಾಯಿ",
          "ಇಗೋ ದುಡ್ಡು",
        ],
      },
      choices: ["glassWater", "repeat", "hereThanks"],
    },
  ],
  "order-quantity": [
    {
      reply: {
        question: "order-quantity-partner",
        answer: "order-quantity-reply",
        variants: [
          "ಎರಡು ಕಾಫಿ ಬೇಕು",
          "ನನಗೆ ಎರಡು ಕಾಫಿ ಬೇಕು",
          "ನಮಗೆ ಎರಡು ಕಾಫಿ ಬೇಕು",
          "ನಮಗೆ ಎರಡು ಕಾಫಿ ಕೊಡಿ",
          "ದಯವಿಟ್ಟು ಎರಡು ಕಾಫಿ ಕೊಡಿ",
          "ಎರಡು ಕಾಫಿ ಕೊಡಿ ದಯವಿಟ್ಟು",
          "ಎರಡು ಕಾಫಿ",
        ],
      },
      choices: ["tea", "order-quantity-reply", "glassWater"],
    },
    {
      reply: {
        question: "ask-for-bill-partner",
        answer: "ask-for-bill-reply",
        variants: [
          "ಬಿಲ್ ಕೊಡಿ",
          "ದಯವಿಟ್ಟು ಬಿಲ್ ಕೊಡಿ",
          "ಬಿಲ್ ಬೇಕು",
          "ಇಲ್ಲ ಬಿಲ್ ಕೊಡಿ",
          "ಬೇಡ ಬಿಲ್ ಬೇಕು",
          "ಬೇಡ ದಯವಿಟ್ಟು ಬಿಲ್ ಕೊಡಿ",
        ],
      },
      choices: ["glassWater", "yesSugar", "ask-for-bill-reply"],
    },
  ],
};

export function rehearsalTurns(
  lesson: Lesson,
): { id: PhraseId; partner: boolean }[] {
  const rounds = pilotConversations[lesson.id];
  if (!rounds) {
    return lesson.turns.map((id, index) => ({
      id,
      partner: index === lesson.partnerTurn,
    }));
  }

  return [
    { id: lesson.turns[0], partner: false },
    ...rounds.flatMap(({ reply, followUps }) => {
      const followUp = followUps?.[reply.answer];
      return [
        { id: reply.question, partner: true },
        { id: reply.answer, partner: false },
        ...(followUp ? [{ id: followUp, partner: true }] : []),
      ];
    }),
  ];
}
