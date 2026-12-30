import {
  curriculum,
  curriculumPhraseIds,
  isCurriculumDraft,
} from "./curriculum";

export type Lang = "en" | "hi" | "kn";
export type Localized = Record<Lang, string>;

export const tr = (en: string, hi: string, kn: string): Localized => ({
  en,
  hi,
  kn,
});
export const languageNames: Localized = tr("English", "हिन्दी", "ಕನ್ನಡ");

const pilotPhrases = {
  hello: { latin: "Namaskāra", ...tr("Hello.", "नमस्कार।", "ನಮಸ್ಕಾರ.") },
  how: {
    latin: "Nīvu hēgiddīri?",
    ...tr("How are you?", "आप कैसे हैं?", "ನೀವು ಹೇಗಿದ್ದೀರಿ?"),
  },
  fine: {
    latin: "Cennāgiddēne",
    ...tr("I’m doing well.", "मैं ठीक हूँ।", "ಚೆನ್ನಾಗಿದ್ದೇನೆ."),
  },
  tea: {
    latin: "Ondu chahā koḍi",
    ...tr("One tea, please.", "एक चाय दीजिए।", "ಒಂದು ಚಹಾ ಕೊಡಿ."),
  },
  sugar: {
    latin: "Sakkare bēkā?",
    ...tr("Would you like sugar?", "चीनी चाहिए?", "ಸಕ್ಕರೆ ಬೇಕಾ?"),
  },
  noThanks: {
    latin: "Bēḍa, dhanyavādagaḷu",
    ...tr("No, thank you.", "नहीं, धन्यवाद।", "ಬೇಡ, ಧನ್ಯವಾದಗಳು."),
  },
  fromBengaluru: {
    latin: "Nānu Beṅgaḷūrinda bandiddēne",
    ...tr(
      "I’m from Bengaluru.",
      "मैं बेंगलुरु से हूँ।",
      "ನಾನು ಬೆಂಗಳೂರಿಂದ ಬಂದಿದ್ದೇನೆ.",
    ),
  },
  meToo: {
    latin: "Nanagū santōṣavāyitu",
    ...tr(
      "Nice to meet you too.",
      "मुझे भी आपसे मिलकर खुशी हुई।",
      "ನನಗೂ ಸಂತೋಷವಾಯಿತು.",
    ),
  },
  yesSugar: {
    latin: "Haudu, sakkare hāki",
    ...tr(
      "Yes, please add sugar.",
      "हाँ, चीनी डाल दीजिए।",
      "ಹೌದು, ಸಕ್ಕರೆ ಹಾಕಿ.",
    ),
  },
  withSugar: {
    latin: "Sari, sakkare hākuttēne",
    ...tr(
      "Okay, I’ll add sugar.",
      "ठीक है, चीनी डाल दूँगा/दूँगी।",
      "ಸರಿ, ಸಕ್ಕರೆ ಹಾಕುತ್ತೇನೆ.",
    ),
  },
  withoutSugar: {
    latin: "Sari, sakkare hākuvudilla",
    ...tr(
      "Okay, I’ll leave out the sugar.",
      "ठीक है, चीनी नहीं डालूँगा/डालूँगी।",
      "ಸರಿ, ಸಕ್ಕರೆ ಹಾಕುವುದಿಲ್ಲ.",
    ),
  },
  glassWater: {
    latin: "Ondu lōṭa nīru koḍi",
    ...tr(
      "A glass of water, please.",
      "एक गिलास पानी दीजिए।",
      "ಒಂದು ಲೋಟ ನೀರು ಕೊಡಿ.",
    ),
  },
  twentyRupees: {
    latin: "Ippattu rūpāyi āyitu",
    ...tr(
      "That comes to twenty rupees.",
      "बीस रुपये हुए।",
      "ಇಪ್ಪತ್ತು ರೂಪಾಯಿ ಆಯಿತು.",
    ),
  },
  hereThanks: {
    latin: "Ippattu rūpāyi, tagoḷḷi",
    ...tr(
      "Here’s twenty rupees.",
      "ये बीस रुपये लीजिए।",
      "ಇಪ್ಪತ್ತು ರೂಪಾಯಿ, ತಗೊಳ್ಳಿ.",
    ),
  },
  price: {
    latin: "Idu eṣṭu?",
    ...tr("How much is this?", "यह कितने का है?", "ಇದು ಎಷ್ಟು?"),
  },
  lower: {
    latin: "Svalpa kaḍime māḍtīrā?",
    ...tr(
      "Could you lower the price a little?",
      "क्या आप दाम थोड़ा कम करेंगे?",
      "ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡ್ತೀರಾ?",
    ),
  },
  take: {
    latin: "Idanne tegedukoḷḷuttēne",
    ...tr(
      "I’ll take this one.",
      "मैं यही ले लूँगा/लूँगी।",
      "ಇದನ್ನೇ ತೆಗೆದುಕೊಳ್ಳುತ್ತೇನೆ.",
    ),
  },
  bus: {
    latin: "Bas nildāṇa ellide?",
    ...tr(
      "Where is the bus stop?",
      "बस स्टॉप कहाँ है?",
      "ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?",
    ),
  },
  straight: {
    latin: "Nēravāgi hōgi",
    ...tr("Go straight.", "सीधे जाइए।", "ನೇರವಾಗಿ ಹೋಗಿ."),
  },
  repeat: {
    latin: "Innondu sala hēḷtīrā?",
    ...tr(
      "Could you say that again?",
      "क्या आप फिर से कहेंगे?",
      "ಇನ್ನೊಂದು ಸಲ ಹೇಳ್ತೀರಾ?",
    ),
  },
};

type Phrase = Localized & { latin: string };
type DraftPhraseId = ReturnType<typeof curriculumPhraseIds>[number];

const draftPhrases = Object.fromEntries(
  curriculum.flatMap(({ sessions }) =>
    sessions.filter(isCurriculumDraft).flatMap((session) => {
      const ids = curriculumPhraseIds(session);
      return session.lines.map(([kn, latin, en, hi], index) => [
        ids[index],
        { kn, latin, en, hi },
      ]);
    }),
  ),
) as Record<DraftPhraseId, Phrase>;

const conversationPhrases = {
  mitraIntroducesRavi: {
    latin: "Nanna hesaru Ravi",
    ...tr("My name is Ravi.", "मेरा नाम रवि है।", "ನನ್ನ ಹೆಸರು ರವಿ."),
  },
  "hometown-now-question": {
    latin: "Nīvu īga elli vāsa māḍuttīrā?",
    ...tr(
      "Where do you live now?",
      "अब आप कहाँ रहते हैं?",
      "ನೀವು ಈಗ ಎಲ್ಲಿ ವಾಸ ಮಾಡುತ್ತೀರಾ?",
    ),
  },
  "hometown-now-reply": {
    latin: "Nānu īga Beṅgaḷūrinalli vāsa māḍuttēne",
    ...tr(
      "I live in Bengaluru now.",
      "अब मैं बेंगलुरु में रहता/रहती हूँ।",
      "ನಾನು ಈಗ ಬೆಂಗಳೂರಿನಲ್ಲಿ ವಾಸ ಮಾಡುತ್ತೇನೆ.",
    ),
  },
  "hometown-mysuru-question": {
    latin: "Maisūru hēgide?",
    ...tr("What’s Mysuru like?", "मैसूर कैसा है?", "ಮೈಸೂರು ಹೇಗಿದೆ?"),
  },
  "hometown-mysuru-reply": {
    latin: "Maisūru tumbā cennāgide",
    ...tr(
      "Mysuru is very nice.",
      "मैसूर बहुत अच्छा है।",
      "ಮೈಸೂರು ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ.",
    ),
  },
} satisfies Record<string, Phrase>;

export const phrases = {
  ...pilotPhrases,
  ...draftPhrases,
  ...conversationPhrases,
};
export type PhraseId = keyof typeof phrases;

function fromTranslation([en, hi, kn]: readonly [string, string, string]) {
  return tr(en, hi, kn);
}

export const courseLevels = curriculum.map(({ id, title }) => ({
  id,
  title: fromTranslation(title),
}));

export type Lesson = {
  id: string;
  level: (typeof courseLevels)[number]["id"];
  title: Localized;
  goal: Localized;
  note: Localized;
  icon: (typeof curriculum)[number]["icon"];
  accent: string;
  partnerTurn?: number;
  recap?: boolean;
  turns: readonly [PhraseId, PhraseId, PhraseId];
  choices: readonly [PhraseId, PhraseId, PhraseId];
};

const pilotLessons = {
  hello: {
    id: "hello",
    level: "foundations",
    title: tr("First hellos", "पहली मुलाक़ात", "ಮೊದಲ ಭೇಟಿ"),
    goal: tr(
      "Greet someone and ask how they are.",
      "अभिवादन करें और हाल पूछें।",
      "ನಮಸ್ಕಾರ ಹೇಳಿ, ಅವರ ಯೋಗಕ್ಷೇಮ ವಿಚಾರಿಸಿ.",
    ),
    note: tr(
      "Use nīvu as a respectful ‘you’ when meeting someone.",
      "पहली मुलाक़ात में आदर से ‘आप’ कहने के लिए ‘ನೀವು’ बोलें।",
      "ಮೊದಲ ಭೇಟಿಯಲ್ಲಿ ಗೌರವದಿಂದ ‘ನೀವು’ ಎಂದು ಬಳಸಿ.",
    ),
    icon: "hand-wave-outline",
    accent: "#DFEAD7",
    partnerTurn: 1,
    turns: ["hello", "how", "fine"],
    choices: ["tea", "fine", "repeat"],
  },
  tea: {
    id: "tea",
    level: "food",
    title: tr("At the tea stall", "चाय की दुकान पर", "ಚಹಾ ಅಂಗಡಿಯಲ್ಲಿ"),
    goal: tr(
      "Order tea and answer a follow-up question.",
      "चाय मँगाएँ और अगले सवाल का जवाब दें।",
      "ಚಹಾ ಕೇಳಿ, ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರ ಕೊಡಿ.",
    ),
    note: tr(
      "Koḍi is a polite way to ask someone to give you something.",
      "कुछ माँगते समय ‘ಕೊಡಿ’ का मतलब ‘दीजिए’ है।",
      "ಏನನ್ನಾದರೂ ಕೇಳುವಾಗ ‘ಕೊಡಿ’ ಎಂಬುದು ಗೌರವದ ರೂಪ.",
    ),
    icon: "cup-outline",
    accent: "#ECD8C7",
    partnerTurn: 1,
    turns: ["tea", "sugar", "noThanks"],
    choices: ["noThanks", "bus", "price"],
  },
  market: {
    id: "market",
    level: "everyday",
    title: tr("At the market", "बाज़ार में", "ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ"),
    goal: tr(
      "Ask a price, bargain politely, and choose an item.",
      "दाम पूछें, विनम्रता से मोलभाव करें और सामान चुनें।",
      "ಬೆಲೆ ಕೇಳಿ, ವಿನಯದಿಂದ ಚೌಕಾಶಿ ಮಾಡಿ, ವಸ್ತು ಆಯ್ಕೆಮಾಡಿ.",
    ),
    note: tr(
      "Svalpa means ‘a little’ and softens a request.",
      "‘ಸ್ವಲ್ಪ’ का मतलब ‘थोड़ा’ है। इससे अनुरोध नरम लगता है।",
      "‘ಸ್ವಲ್ಪ’ ಪದವು ಕೋರಿಕೆಯನ್ನು ಮೃದುವಾಗಿಸುತ್ತದೆ.",
    ),
    icon: "basket-outline",
    accent: "#F0E3C6",
    turns: ["price", "lower", "take"],
    choices: ["noThanks", "repeat", "take"],
  },
  way: {
    id: "way",
    level: "transport",
    title: tr("Find your way", "रास्ता पूछें", "ದಾರಿ ಕೇಳಿ"),
    goal: tr(
      "Find a bus stop and ask someone to repeat directions.",
      "बस स्टॉप ढूँढ़ें और रास्ता दोहराने को कहें।",
      "ಬಸ್ ನಿಲ್ದಾಣ ಹುಡುಕಿ, ದಾರಿಯನ್ನು ಮತ್ತೆ ಹೇಳಲು ಕೇಳಿ.",
    ),
    note: tr(
      "Use innondu sala to ask for something one more time.",
      "‘ಇನ್ನೊಂದು ಸಲ’ का अर्थ ‘एक बार और’ है।",
      "‘ಇನ್ನೊಂದು ಸಲ’ ಎಂದರೆ ಮತ್ತೆ ಒಂದು ಬಾರಿ.",
    ),
    icon: "bus-stop",
    accent: "#DCE9E4",
    partnerTurn: 1,
    turns: ["bus", "straight", "repeat"],
    choices: ["repeat", "how", "tea"],
  },
} satisfies Record<string, Lesson>;

export const lessons: readonly Lesson[] = curriculum.flatMap((unit) => {
  const sessions = unit.sessions.map((session): Omit<Lesson, "choices"> => {
    if (!isCurriculumDraft(session)) return pilotLessons[session];

    const goal = fromTranslation(session.goal);
    return {
      id: session.id,
      level: unit.id,
      title: fromTranslation(session.title),
      goal,
      note: "note" in session ? fromTranslation(session.note) : goal,
      icon: unit.icon,
      accent: unit.accent,
      partnerTurn: 1,
      recap: "recap" in session,
      turns: curriculumPhraseIds(session),
    };
  });

  return sessions.map((session, index): Lesson => {
    if (session.id in pilotLessons)
      return pilotLessons[session.id as keyof typeof pilotLessons];

    const answer = session.turns[2];
    const firstDistractor = sessions[(index + 1) % sessions.length].turns[2];
    const secondDistractor = sessions[(index + 2) % sessions.length].turns[2];
    const choices: Lesson["choices"] =
      index % 3 === 0
        ? [answer, firstDistractor, secondDistractor]
        : index % 3 === 1
          ? [firstDistractor, answer, secondDistractor]
          : [firstDistractor, secondDistractor, answer];
    return { ...session, choices };
  });
});

export const phraseIds = Object.keys(phrases) as PhraseId[];
