type Translation = readonly [english: string, hindi: string, kannada: string];
type Line = readonly [
  kannada: string,
  romanization: string,
  english: string,
  hindi: string,
];

type Draft = {
  id: string;
  title: Translation;
  goal: Translation;
  note?: Translation;
  lines: readonly [opening: Line, partner: Line, reply: Line];
  recap?: true;
};

type Unit = {
  id: string;
  title: Translation;
  icon: string;
  accent: string;
  sessions: readonly (Draft | "hello" | "tea" | "market" | "way")[];
};

// First-party authoring drafts. Kannada usage, meanings, and register need
// independent review before these lessons go into a public release.
export const curriculum = [
  {
    id: "foundations",
    title: ["First conversations", "पहली बातचीत", "ಮೊದಲ ಮಾತುಕತೆಗಳು"],
    icon: "hand-wave-outline",
    accent: "#DFEAD7",
    sessions: [
      "hello",
      {
        id: "introductions",
        title: ["Exchange names", "नाम पूछें", "ಹೆಸರು ಕೇಳಿ"],
        goal: [
          "Say your name and ask theirs.",
          "अपना नाम बताकर उनका नाम पूछें।",
          "ನಿಮ್ಮ ಹೆಸರನ್ನು ಹೇಳಿ, ಅವರ ಹೆಸರನ್ನು ಕೇಳಿ.",
        ],
        lines: [
          ["ನಮಸ್ಕಾರ.", "Namaskāra", "Hello.", "नमस्कार।"],
          [
            "ನಿಮ್ಮ ಹೆಸರೇನು?",
            "Nimma hesarēnu?",
            "What’s your name?",
            "आपका नाम क्या है?",
          ],
          [
            "ನನ್ನ ಹೆಸರು ಆಶಾ. ನಿಮ್ಮ ಹೆಸರೇನು?",
            "Nanna hesaru Āśā. Nimma hesarēnu?",
            "My name is Asha. What’s yours?",
            "मेरा नाम आशा है। आपका नाम क्या है?",
          ],
        ],
      },
      {
        id: "hometown",
        title: ["Where you’re from", "आप कहाँ से हैं", "ನೀವು ಎಲ್ಲಿಯವರು"],
        goal: [
          "Tell someone where you’re from.",
          "बताएँ कि आप कहाँ से हैं।",
          "ನೀವು ಎಲ್ಲಿಯವರು ಎಂದು ಹೇಳಿ.",
        ],
        lines: [
          [
            "ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಿ ಖುಷಿಯಾಯಿತು.",
            "Nimmannu bhēṭiyāgi khuṣiyāyitu",
            "Nice to meet you.",
            "आपसे मिलकर खुशी हुई।",
          ],
          [
            "ನೀವು ಯಾವ ಊರಿನವರು?",
            "Nīvu yāva ūrinavaru?",
            "Where are you from?",
            "आप किस शहर या गाँव से हैं?",
          ],
          [
            "ನಾನು ಮೈಸೂರಿನಿಂದ ಬಂದಿದ್ದೇನೆ.",
            "Nānu Maisūrininda bandiddēne",
            "I’m from Mysuru.",
            "मैं मैसूर से हूँ।",
          ],
        ],
      },
      {
        id: "slow-down",
        title: [
          "Ask for slower speech",
          "धीरे बोलने को कहें",
          "ನಿಧಾನವಾಗಿ ಮಾತಾಡಲು ಕೇಳಿ",
        ],
        goal: [
          "Ask the other person to slow down politely.",
          "विनम्रता से धीरे बोलने को कहें।",
          "ನಿಧಾನವಾಗಿ ಮಾತಾಡಲು ವಿನಯದಿಂದ ಕೇಳಿ.",
        ],
        lines: [
          [
            "ನಾನು ಕನ್ನಡ ಕಲಿಯುತ್ತಿದ್ದೇನೆ.",
            "Nānu Kannaḍa kaliyuttiddēne",
            "I’m learning Kannada.",
            "मैं कन्नड़ सीख रहा/रही हूँ।",
          ],
          [
            "ನಿಮಗೆ ಅರ್ಥ ಆಯಿತಾ?",
            "Nimage artha āyitā?",
            "Did you understand?",
            "क्या आपको समझ आया?",
          ],
          [
            "ಸ್ವಲ್ಪ ನಿಧಾನವಾಗಿ ಮಾತಾಡುತ್ತೀರಾ?",
            "Svalpa nidhānavāgi mātāḍuttīrā?",
            "Could you speak a little more slowly?",
            "क्या आप थोड़ा धीरे बोलेंगे?",
          ],
        ],
      },
      {
        id: "meet-a-neighbor",
        title: [
          "Meet a new neighbor",
          "नए पड़ोसी से मिलें",
          "ಹೊಸ ನೆರೆಹೊರೆಯವರನ್ನು ಭೇಟಿ ಮಾಡಿ",
        ],
        goal: [
          "A neighbor greets you. Introduce yourself as Asha.",
          "पड़ोसी ने अभिवादन किया। अपना नाम आशा बताएँ।",
          "ನೆರೆಹೊರೆಯವರು ನಮಸ್ಕಾರ ಹೇಳಿದರು. ನಿಮ್ಮ ಹೆಸರು ಆಶಾ ಎಂದು ಹೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ಇದು ನಮ್ಮ ಮನೆ.",
            "Idu namma mane",
            "This is our home.",
            "यह हमारा घर है।",
          ],
          [
            "ನಮಸ್ಕಾರ, ನನ್ನ ಹೆಸರು ರವಿ.",
            "Namaskāra, nanna hesaru Ravi",
            "Hello, my name is Ravi.",
            "नमस्कार, मेरा नाम रवि है।",
          ],
          [
            "ನಮಸ್ಕಾರ, ನನ್ನ ಹೆಸರು ಆಶಾ.",
            "Namaskāra, nanna hesaru Āśā",
            "Hello, my name is Asha.",
            "नमस्कार, मेरा नाम आशा है।",
          ],
        ],
      },
    ],
  },
  {
    id: "food",
    title: [
      "Tea stall and eating out",
      "चाय की दुकान और खाना",
      "ಚಹಾ ಅಂಗಡಿ ಮತ್ತು ಊಟ",
    ],
    icon: "cup-outline",
    accent: "#ECD8C7",
    sessions: [
      "tea",
      {
        id: "order-quantity",
        title: ["Order for two", "दो लोगों के लिए मँगाएँ", "ಇಬ್ಬರಿಗೆ ಕೇಳಿ"],
        goal: ["Order two coffees.", "दो कॉफ़ी मँगाएँ।", "ಎರಡು ಕಾಫಿ ಕೇಳಿ."],
        note: [
          "Eraḍu means ‘two’. Put it before kāphi, then add koḍi to ask politely.",
          "‘ಎರಡು’ का मतलब ‘दो’ है। इसे ‘ಕಾಫಿ’ से पहले कहें और विनम्रता से माँगने के लिए ‘ಕೊಡಿ’ जोड़ें।",
          "‘ಎರಡು’ ಅನ್ನು ‘ಕಾಫಿ’ಗೆ ಮುಂಚೆ ಹೇಳಿ. ಗೌರವದಿಂದ ಕೇಳಲು ‘ಕೊಡಿ’ ಸೇರಿಸಿ.",
        ],
        lines: [
          ["ನಮಸ್ಕಾರ.", "Namaskāra", "Hello.", "नमस्कार।"],
          ["ಏನು ಬೇಕು?", "Ēnu bēku?", "What would you like?", "क्या चाहिए?"],
          [
            "ಎರಡು ಕಾಫಿ ಕೊಡಿ.",
            "Eraḍu kāphi koḍi",
            "Two coffees, please.",
            "दो कॉफ़ी दीजिए।",
          ],
        ],
      },
      {
        id: "food-preference",
        title: ["Say what you can eat", "खाने की पसंद बताएँ", "ಊಟದ ಆಯ್ಕೆ ಹೇಳಿ"],
        goal: [
          "Ask whether a dish contains eggs.",
          "पूछें कि खाने में अंडा है या नहीं।",
          "ಈ ತಿಂಡಿಯಲ್ಲಿ ಮೊಟ್ಟೆ ಇದೆಯೇ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಈ ತಿಂಡಿ ಏನು?",
            "Ī tiṇḍi ēnu?",
            "What is this snack?",
            "यह नाश्ता क्या है?",
          ],
          ["ಇದು ದೋಸೆ.", "Idu dōse", "This is dosa.", "यह डोसा है।"],
          [
            "ಇದರಲ್ಲಿ ಮೊಟ್ಟೆ ಇದೆಯಾ?",
            "Idaralli moṭṭe ideyā?",
            "Does this have egg in it?",
            "क्या इसमें अंडा है?",
          ],
        ],
      },
      {
        id: "ask-for-bill",
        title: ["Ask for the bill", "बिल माँगें", "ಬಿಲ್ ಕೇಳಿ"],
        goal: [
          "Ask for the bill after your meal.",
          "खाने के बाद बिल माँगें।",
          "ಊಟವಾದ ಮೇಲೆ ಬಿಲ್ ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಊಟ ತುಂಬಾ ಚೆನ್ನಾಗಿತ್ತು.",
            "Ūṭa tumbā cennāgittu",
            "The meal was very good.",
            "खाना बहुत अच्छा था।",
          ],
          [
            "ಇನ್ನೇನಾದರೂ ಬೇಕಾ?",
            "Innēnādaru bēkā?",
            "Would you like anything else?",
            "और कुछ चाहिए?",
          ],
          [
            "ಬೇಡ, ಬಿಲ್ ಕೊಡಿ.",
            "Bēḍa, bil koḍi",
            "No, please give me the bill.",
            "नहीं, बिल दीजिए।",
          ],
        ],
      },
      {
        id: "change-your-order",
        title: ["Change your order", "ऑर्डर बदलें", "ಆರ್ಡರ್ ಬದಲಿಸಿ"],
        goal: [
          "There’s no tea. Ask for one coffee.",
          "चाय नहीं है। एक कॉफ़ी माँगें।",
          "ಚಹಾ ಇಲ್ಲ. ಒಂದು ಕಾಫಿ ಕೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ಒಂದು ಚಹಾ ಕೊಡಿ.",
            "Ondu cahā koḍi",
            "One tea, please.",
            "एक चाय दीजिए।",
          ],
          [
            "ಚಹಾ ಇಲ್ಲ, ಕಾಫಿ ಇದೆ.",
            "Cahā illa, kāphi ide",
            "There’s no tea. We have coffee.",
            "चाय नहीं है, कॉफ़ी है।",
          ],
          [
            "ಸರಿ, ಒಂದು ಕಾಫಿ ಕೊಡಿ.",
            "Sari, ondu kāphi koḍi",
            "Okay, one coffee, please.",
            "ठीक है, एक कॉफ़ी दीजिए।",
          ],
        ],
      },
    ],
  },
  {
    id: "everyday",
    title: ["Shopping and payments", "खरीदारी और भुगतान", "ಖರೀದಿ ಮತ್ತು ಪಾವತಿ"],
    icon: "basket-outline",
    accent: "#F0E3C6",
    sessions: [
      "market",
      {
        id: "buy-by-weight",
        title: ["Buy by weight", "वज़न से खरीदें", "ತೂಕದ ಲೆಕ್ಕದಲ್ಲಿ ಕೊಳ್ಳಿ"],
        goal: [
          "Ask for half a kilo of tomatoes.",
          "आधा किलो टमाटर माँगें।",
          "ಅರ್ಧ ಕಿಲೋ ಟೊಮೇಟೊ ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಟೊಮೇಟೊ ಇದೆಯಾ?",
            "Ṭomēṭo ideyā?",
            "Do you have tomatoes?",
            "टमाटर हैं?",
          ],
          [
            "ಇದೆ. ಎಷ್ಟು ಬೇಕು?",
            "Ide. Eṣṭu bēku?",
            "Yes. How much do you want?",
            "हाँ। कितना चाहिए?",
          ],
          [
            "ಅರ್ಧ ಕಿಲೋ ಕೊಡಿ.",
            "Ardha kilō koḍi",
            "Half a kilo, please.",
            "आधा किलो दीजिए।",
          ],
        ],
      },
      {
        id: "payment-options",
        title: [
          "Ask how to pay",
          "भुगतान का तरीका पूछें",
          "ಹಣ ಹೇಗೆ ಕೊಡಬೇಕು ಎಂದು ಕೇಳಿ",
        ],
        goal: [
          "Ask if you can pay by UPI.",
          "पूछें कि यूपीआई से भुगतान कर सकते हैं या नहीं।",
          "ಯುಪಿಐ ಮೂಲಕ ಹಣ ಕೊಡಬಹುದಾ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಒಟ್ಟು ಎಷ್ಟು ಆಯಿತು?",
            "Oṭṭu eṣṭu āyitu?",
            "How much is the total?",
            "कुल कितना हुआ?",
          ],
          ["ನೂರು ರೂಪಾಯಿ.", "Nūru rūpāyi", "One hundred rupees.", "सौ रुपये।"],
          [
            "ಯುಪಿಐ ಮೂಲಕ ಹಣ ಕೊಡಬಹುದಾ?",
            "Yu-pi-ai mūlaka haṇa koḍabahudā?",
            "Can I pay by UPI?",
            "क्या यूपीआई से पैसे दे सकता/सकती हूँ?",
          ],
        ],
      },
      {
        id: "wrong-item",
        title: [
          "Correct a wrong item",
          "गलत सामान बदलवाएँ",
          "ತಪ್ಪಾದ ವಸ್ತುವನ್ನು ಬದಲಿಸಿ",
        ],
        goal: [
          "Say you wanted the smaller one.",
          "बताएँ कि आपको छोटा वाला चाहिए था।",
          "ನಿಮಗೆ ಚಿಕ್ಕದು ಬೇಕಿತ್ತು ಎಂದು ಹೇಳಿ.",
        ],
        lines: [
          [
            "ದಯವಿಟ್ಟು ಇದನ್ನು ನೋಡಿ.",
            "Dayaviṭṭu idannu nōḍi",
            "Please look at this.",
            "कृपया इसे देखिए।",
          ],
          ["ಏನಾಯಿತು?", "Ēnāyitu?", "What happened?", "क्या हुआ?"],
          [
            "ನನಗೆ ಚಿಕ್ಕದು ಬೇಕಿತ್ತು.",
            "Nanage cikkadu bēkittu",
            "I wanted the smaller one.",
            "मुझे छोटा वाला चाहिए था।",
          ],
        ],
      },
      {
        id: "shop-on-a-budget",
        title: [
          "Stay within your budget",
          "बजट में खरीदें",
          "ನಿಮ್ಮ ಬಜೆಟ್‌ನಲ್ಲಿ ಕೊಳ್ಳಿ",
        ],
        goal: [
          "The item costs too much. Ask to see a cheaper one.",
          "सामान महँगा है। सस्ता वाला दिखाने को कहें।",
          "ಇದರ ಬೆಲೆ ಜಾಸ್ತಿ. ಕಡಿಮೆ ಬೆಲೆಯದು ತೋರಿಸಲು ಕೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ಇದರ ಬೆಲೆ ಎಷ್ಟು?",
            "Idara bele eṣṭu?",
            "How much does this cost?",
            "इसकी कीमत कितनी है?",
          ],
          [
            "ಇನ್ನೂರು ರೂಪಾಯಿ.",
            "Innūru rūpāyi",
            "Two hundred rupees.",
            "दो सौ रुपये।",
          ],
          [
            "ಕಡಿಮೆ ಬೆಲೆಯದು ತೋರಿಸುತ್ತೀರಾ?",
            "Kaḍime beleyadu tōrisuttīrā?",
            "Could you show me a cheaper one?",
            "क्या आप सस्ता वाला दिखाएँगे?",
          ],
        ],
      },
    ],
  },
  {
    id: "transport",
    title: [
      "Directions and transport",
      "रास्ते और यातायात",
      "ದಾರಿ ಮತ್ತು ಸಾರಿಗೆ",
    ],
    icon: "bus-stop",
    accent: "#DCE9E4",
    sessions: [
      "way",
      {
        id: "confirm-a-turn",
        title: ["Confirm a turn", "मोड़ की पुष्टि करें", "ತಿರುವನ್ನು ಖಚಿತಪಡಿಸಿ"],
        goal: [
          "Check whether the turn is to the left.",
          "पूछें कि बाएँ मुड़ना है या नहीं।",
          "ಎಡಕ್ಕೆ ತಿರುಗಬೇಕೇ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಅಂಚೆ ಕಚೇರಿ ಎಲ್ಲಿದೆ?",
            "Ance kacēri ellide?",
            "Where is the post office?",
            "डाकघर कहाँ है?",
          ],
          [
            "ಮುಂದಿನ ತಿರುವಿನಲ್ಲಿ ತಿರುಗಿ.",
            "Mundina tiruvinalli tirugi",
            "Turn at the next junction.",
            "अगले मोड़ पर मुड़िए।",
          ],
          [
            "ಎಡಕ್ಕೆ ತಿರುಗಬೇಕಾ?",
            "Eḍakke tirugabēkā?",
            "Should I turn left?",
            "क्या बाएँ मुड़ना है?",
          ],
        ],
      },
      {
        id: "check-a-bus",
        title: ["Take the right bus", "सही बस लें", "ಸರಿಯಾದ ಬಸ್ ಹಿಡಿಯಿರಿ"],
        goal: [
          "Check if the bus goes to Majestic.",
          "पूछें कि बस मैजेस्टिक जाती है या नहीं।",
          "ಈ ಬಸ್ ಮೆಜೆಸ್ಟಿಕ್‌ಗೆ ಹೋಗುತ್ತದೆಯಾ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಕ್ಷಮಿಸಿ, ಒಂದು ಪ್ರಶ್ನೆ.",
            "Kṣamisi, ondu praśne",
            "Excuse me, one question.",
            "माफ़ कीजिए, एक सवाल है।",
          ],
          ["ಹೇಳಿ.", "Hēḷi", "Go ahead.", "कहिए।"],
          [
            "ಈ ಬಸ್ ಮೆಜೆಸ್ಟಿಕ್‌ಗೆ ಹೋಗುತ್ತದೆಯಾ?",
            "Ī bas Mejesṭik-ge hōguttadeyā?",
            "Does this bus go to Majestic?",
            "क्या यह बस मैजेस्टिक जाती है?",
          ],
        ],
      },
      {
        id: "auto-fare",
        title: ["Ask an auto fare", "ऑटो का किराया पूछें", "ಆಟೋ ದರ ಕೇಳಿ"],
        goal: [
          "Ask how much the auto ride will cost.",
          "ऑटो का किराया पूछें।",
          "ಆಟೋಗೆ ಎಷ್ಟು ಆಗುತ್ತದೆ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಮೆಟ್ರೋ ನಿಲ್ದಾಣಕ್ಕೆ ಹೋಗುತ್ತೀರಾ?",
            "Meṭrō nildāṇakke hōguttīrā?",
            "Will you go to the metro station?",
            "मेट्रो स्टेशन चलेंगे?",
          ],
          ["ಹೌದು, ಬನ್ನಿ.", "Haudu, banni", "Yes, hop in.", "हाँ, आइए।"],
          [
            "ಎಷ್ಟು ಆಗುತ್ತದೆ?",
            "Eṣṭu āguttade?",
            "How much will it cost?",
            "कितना लगेगा?",
          ],
        ],
      },
      {
        id: "find-a-new-route",
        title: [
          "Find another route",
          "दूसरा रास्ता ढूँढ़ें",
          "ಬೇರೆ ದಾರಿ ಹುಡುಕಿ",
        ],
        goal: [
          "The bus isn’t running. Ask where the metro station is.",
          "बस नहीं चल रही है। मेट्रो स्टेशन का रास्ता पूछें।",
          "ಬಸ್ ಓಡುತ್ತಿಲ್ಲ. ಮೆಟ್ರೋ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ ಎಂದು ಕೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ಇಲ್ಲಿಂದ ಬಸ್ ಇದೆಯಾ?",
            "Illinda bas ideyā?",
            "Is there a bus from here?",
            "क्या यहाँ से बस मिलती है?",
          ],
          [
            "ಇವತ್ತು ಬಸ್ ಇಲ್ಲ.",
            "Ivattu bas illa",
            "There’s no bus today.",
            "आज बस नहीं है।",
          ],
          [
            "ಮೆಟ್ರೋ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?",
            "Meṭrō nildāṇa ellide?",
            "Where is the metro station?",
            "मेट्रो स्टेशन कहाँ है?",
          ],
        ],
      },
    ],
  },
  {
    id: "home",
    title: ["Home and neighborhood", "घर और आस-पड़ोस", "ಮನೆ ಮತ್ತು ನೆರೆಹೊರೆ"],
    icon: "home-outline",
    accent: "#E8EBD6",
    sessions: [
      {
        id: "say-where-you-live",
        title: [
          "Say where you live",
          "बताएँ कि आप कहाँ रहते हैं",
          "ನೀವು ಎಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ ಎಂದು ಹೇಳಿ",
        ],
        goal: [
          "Tell a neighbor you live nearby.",
          "पड़ोसी को बताएँ कि आप पास में रहते हैं।",
          "ಹತ್ತಿರದಲ್ಲೇ ವಾಸಿಸುತ್ತೀರಿ ಎಂದು ಹೇಳಿ.",
        ],
        lines: [
          [
            "ನಾನು ಇಲ್ಲಿಗೆ ಹೊಸಬಳು.",
            "Nānu illige hosabaḷu",
            "I’m new here. (woman speaking)",
            "मैं यहाँ नई हूँ।",
          ],
          [
            "ನೀವು ಎಲ್ಲಿ ವಾಸ ಮಾಡುತ್ತೀರಿ?",
            "Nīvu elli vāsa māḍuttīri?",
            "Where do you live?",
            "आप कहाँ रहते हैं?",
          ],
          [
            "ನಾನು ಇಲ್ಲೇ ಹತ್ತಿರ ವಾಸ ಮಾಡುತ್ತೇನೆ.",
            "Nānu illē hattira vāsa māḍuttēne",
            "I live nearby.",
            "मैं यहीं पास में रहता/रहती हूँ।",
          ],
        ],
      },
      {
        id: "neighbor-visit",
        title: [
          "Talk to a neighbor",
          "पड़ोसी से बात करें",
          "ನೆರೆಹೊರೆಯವರ ಜೊತೆ ಮಾತಾಡಿ",
        ],
        goal: [
          "Thank the neighbor for inviting you in.",
          "घर आने के न्योते के लिए पड़ोसी को धन्यवाद दें।",
          "ಮನೆಗೆ ಕರೆದ ನೆರೆಹೊರೆಯವರಿಗೆ ಧನ್ಯವಾದ ಹೇಳಿ.",
        ],
        lines: [
          [
            "ನಮಸ್ಕಾರ, ಹೇಗಿದ್ದೀರಿ?",
            "Namaskāra, hēgiddīri?",
            "Hello, how are you?",
            "नमस्कार, आप कैसे हैं?",
          ],
          [
            "ಚೆನ್ನಾಗಿದ್ದೇನೆ. ಒಳಗೆ ಬನ್ನಿ.",
            "Cennāgiddēne. Oḷage banni",
            "I’m well. Come in.",
            "मैं ठीक हूँ। अंदर आइए।",
          ],
          [
            "ಕರೆದಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು.",
            "Karediddakke dhanyavādagaḷu",
            "Thank you for inviting me.",
            "बुलाने के लिए धन्यवाद।",
          ],
        ],
      },
      {
        id: "receive-a-delivery",
        title: ["Receive a delivery", "डिलीवरी लें", "ಡೆಲಿವರಿ ಸ್ವೀಕರಿಸಿ"],
        goal: [
          "Tell the delivery person you’ll come downstairs.",
          "डिलीवरी वाले से कहें कि आप नीचे आएँगे।",
          "ನೀವು ಕೆಳಗೆ ಬರುತ್ತೀರಿ ಎಂದು ಡೆಲಿವರಿ ಮಾಡುವವರಿಗೆ ಹೇಳಿ.",
        ],
        lines: [
          ["ಹಲೋ, ಹೇಳಿ.", "Halō, hēḷi", "Hello, go ahead.", "हैलो, कहिए।"],
          [
            "ನಿಮ್ಮ ಪಾರ್ಸಲ್ ಬಂದಿದೆ.",
            "Nimma pārsal bandide",
            "Your parcel is here.",
            "आपका पार्सल आ गया है।",
          ],
          [
            "ಸರಿ, ನಾನು ಕೆಳಗೆ ಬರುತ್ತೇನೆ.",
            "Sari, nānu keḷage baruttēne",
            "Okay, I’ll come downstairs.",
            "ठीक है, मैं नीचे आता/आती हूँ।",
          ],
        ],
      },
      {
        id: "schedule-a-repair",
        title: [
          "Arrange a repair",
          "मरम्मत का समय तय करें",
          "ರಿಪೇರಿಗೆ ಸಮಯ ಗೊತ್ತುಮಾಡಿ",
        ],
        goal: [
          "Ask the repair person to come tomorrow morning.",
          "मरम्मत करने वाले से कल सुबह आने को कहें।",
          "ರಿಪೇರಿಗೆ ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಬರಲು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ನಮ್ಮ ಮನೆಯಲ್ಲಿ ನೀರು ಸೋರುತ್ತಿದೆ.",
            "Namma maneyalli nīru sōruttide",
            "There’s a water leak at home.",
            "हमारे घर में पानी रिस रहा है।",
          ],
          [
            "ನಾನು ಯಾವಾಗ ಬರಲಿ?",
            "Nānu yāvāga barali?",
            "When should I come?",
            "मैं कब आऊँ?",
          ],
          [
            "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಬರುತ್ತೀರಾ?",
            "Nāḷe beḷigge baruttīrā?",
            "Could you come tomorrow morning?",
            "क्या आप कल सुबह आएँगे?",
          ],
        ],
      },
      {
        id: "guide-a-visitor",
        title: [
          "Guide a visitor to your home",
          "मेहमान को घर का रास्ता बताएँ",
          "ಅತಿಥಿಗೆ ಮನೆಗೆ ದಾರಿ ತಿಳಿಸಿ",
        ],
        goal: [
          "Your guest is at the gate. Tell them the flat is on the second floor.",
          "मेहमान गेट पर हैं। बताएँ कि फ़्लैट दूसरी मंज़िल पर है।",
          "ಅತಿಥಿ ಗೇಟಿನ ಬಳಿ ಇದ್ದಾರೆ. ಫ್ಲಾಟ್ ಎರಡನೇ ಮಹಡಿಯಲ್ಲಿದೆ ಎಂದು ಹೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ನೀವು ಎಲ್ಲಿದ್ದೀರಿ?",
            "Nīvu elliddīri?",
            "Where are you?",
            "आप कहाँ हैं?",
          ],
          [
            "ನಾನು ಗೇಟಿನ ಹತ್ತಿರ ಇದ್ದೇನೆ.",
            "Nānu gēṭina hattira iddēne",
            "I’m near the gate.",
            "मैं गेट के पास हूँ।",
          ],
          [
            "ನಮ್ಮ ಫ್ಲಾಟ್ ಎರಡನೇ ಮಹಡಿಯಲ್ಲಿದೆ.",
            "Namma phlāṭ eraḍanē mahaḍiyallide",
            "Our flat is on the second floor.",
            "हमारा फ़्लैट दूसरी मंज़िल पर है।",
          ],
        ],
      },
    ],
  },
  {
    id: "work",
    title: ["Work and small talk", "काम और हल्की बातचीत", "ಕೆಲಸ ಮತ್ತು ಹರಟೆ"],
    icon: "briefcase-outline",
    accent: "#E3E6EE",
    sessions: [
      {
        id: "talk-about-work",
        title: [
          "Introduce yourself at work",
          "काम पर अपना परिचय दें",
          "ಕೆಲಸದಲ್ಲಿ ಪರಿಚಯ ಮಾಡಿಕೊಳ್ಳಿ",
        ],
        goal: [
          "Tell someone you work on the sales team.",
          "बताएँ कि आप बिक्री टीम में काम करते हैं।",
          "ನೀವು ಮಾರಾಟ ತಂಡದಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ ಎಂದು ಹೇಳಿ.",
        ],
        lines: [
          [
            "ಇಲ್ಲಿ ನನ್ನ ಮೊದಲ ದಿನ.",
            "Illi nanna modala dina",
            "It’s my first day here.",
            "यहाँ मेरा पहला दिन है।",
          ],
          [
            "ನೀವು ಯಾವ ತಂಡದಲ್ಲಿದ್ದೀರಿ?",
            "Nīvu yāva taṇḍadalliddīri?",
            "Which team are you on?",
            "आप किस टीम में हैं?",
          ],
          [
            "ನಾನು ಮಾರಾಟ ತಂಡದಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ.",
            "Nānu mārāṭa taṇḍadalli kelasa māḍuttēne",
            "I work on the sales team.",
            "मैं बिक्री टीम में काम करता/करती हूँ।",
          ],
        ],
      },
      {
        id: "ask-for-work-help",
        title: ["Ask for help", "मदद माँगें", "ಸಹಾಯ ಕೇಳಿ"],
        goal: [
          "Ask for help with this form.",
          "इस फ़ॉर्म को भरने में मदद माँगें।",
          "ಈ ಅರ್ಜಿಯನ್ನು ತುಂಬಲು ಸಹಾಯ ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಒಂದು ನಿಮಿಷ ಸಮಯ ಇದೆಯಾ?",
            "Ondu nimiṣa samaya ideyā?",
            "Do you have a minute?",
            "क्या आपके पास एक मिनट है?",
          ],
          ["ಇದೆ, ಹೇಳಿ.", "Ide, hēḷi", "Yes, go ahead.", "हाँ, कहिए।"],
          [
            "ಈ ಅರ್ಜಿಯನ್ನು ತುಂಬಲು ಸಹಾಯ ಮಾಡುತ್ತೀರಾ?",
            "Ī arjiyannu tumbalu sahāya māḍuttīrā?",
            "Could you help me fill out this form?",
            "क्या आप यह फ़ॉर्म भरने में मदद करेंगे?",
          ],
        ],
      },
      {
        id: "agree-on-time",
        title: [
          "Agree on a meeting time",
          "मुलाक़ात का समय तय करें",
          "ಭೇಟಿಯ ಸಮಯ ನಿಗದಿಪಡಿಸಿ",
        ],
        goal: [
          "Say that three o’clock works for you.",
          "बताएँ कि तीन बजे का समय ठीक है।",
          "ಮೂರು ಗಂಟೆ ನಿಮಗೆ ಸರಿ ಎಂದು ಹೇಳಿ.",
        ],
        lines: [
          [
            "ಇವತ್ತು ಭೇಟಿಯಾಗೋಣವಾ?",
            "Ivattu bhēṭiyāgōṇavā?",
            "Shall we meet today?",
            "क्या आज मिलें?",
          ],
          [
            "ಮೂರು ಗಂಟೆಗೆ ಆಗುತ್ತಾ?",
            "Mūru gaṇṭege āguttā?",
            "Does three o’clock work?",
            "क्या तीन बजे ठीक रहेगा?",
          ],
          [
            "ಹೌದು, ಮೂರು ಗಂಟೆಗೆ ಸರಿ.",
            "Haudu, mūru gaṇṭege sari",
            "Yes, three works for me.",
            "हाँ, तीन बजे ठीक है।",
          ],
        ],
      },
      {
        id: "decline-an-invitation",
        title: [
          "Decline an invitation politely",
          "न्योता विनम्रता से टालें",
          "ಆಹ್ವಾನವನ್ನು ವಿನಯದಿಂದ ನಿರಾಕರಿಸಿ",
        ],
        goal: [
          "Say you can’t come today and suggest tomorrow.",
          "बताएँ कि आप आज नहीं आ सकते और कल का सुझाव दें।",
          "ಇವತ್ತು ಬರಲು ಆಗುವುದಿಲ್ಲ ಎಂದು ಹೇಳಿ, ನಾಳೆ ಭೇಟಿಯಾಗಲು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಊಟಕ್ಕೆ ಹೊರಗೆ ಹೋಗೋಣವಾ?",
            "Ūṭakke horage hōgōṇavā?",
            "Shall we go out for lunch?",
            "क्या बाहर खाने चलें?",
          ],
          [
            "ಇವತ್ತು ಬರ್ತೀರಾ?",
            "Ivattu bartīrā?",
            "Will you come today?",
            "क्या आज आएँगे?",
          ],
          [
            "ಇವತ್ತು ಆಗಲ್ಲ. ನಾಳೆ ಹೋಗೋಣವಾ?",
            "Ivattu āgalla. Nāḷe hōgōṇavā?",
            "I can’t today. Shall we go tomorrow?",
            "आज नहीं हो पाएगा। क्या कल चलें?",
          ],
        ],
      },
      {
        id: "reschedule-at-work",
        title: [
          "Reschedule a meeting",
          "मुलाक़ात का समय बदलें",
          "ಭೇಟಿಯ ಸಮಯ ಬದಲಿಸಿ",
        ],
        goal: [
          "The morning is full. Suggest tomorrow afternoon.",
          "सुबह समय नहीं है। कल दोपहर का सुझाव दें।",
          "ಬೆಳಿಗ್ಗೆ ಸಮಯವಿಲ್ಲ. ನಾಳೆ ಮಧ್ಯಾಹ್ನ ಭೇಟಿಯಾಗಲು ಕೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ನಾಳೆ ಭೇಟಿಯಾಗಬಹುದಾ?",
            "Nāḷe bhēṭiyāgabahudā?",
            "Can we meet tomorrow?",
            "क्या कल मिल सकते हैं?",
          ],
          [
            "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ನನಗೆ ಸಮಯ ಇಲ್ಲ.",
            "Nāḷe beḷigge nanage samaya illa",
            "I’m busy tomorrow morning.",
            "कल सुबह मेरे पास समय नहीं है।",
          ],
          [
            "ನಾಳೆ ಮಧ್ಯಾಹ್ನ ಹೇಗೆ?",
            "Nāḷe madhyāhna hēge?",
            "How about tomorrow afternoon?",
            "कल दोपहर कैसी रहेगी?",
          ],
        ],
      },
    ],
  },
  {
    id: "appointments",
    title: [
      "Appointments and practical help",
      "अपॉइंटमेंट और ज़रूरी मदद",
      "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಮತ್ತು ಅಗತ್ಯ ಸಹಾಯ",
    ],
    icon: "calendar-clock",
    accent: "#F1E0D7",
    sessions: [
      {
        id: "book-an-appointment",
        title: [
          "Book an appointment",
          "अपॉइंटमेंट लें",
          "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ತೆಗೆದುಕೊಳ್ಳಿ",
        ],
        goal: [
          "Ask for an appointment tomorrow morning.",
          "कल सुबह का अपॉइंटमेंट माँगें।",
          "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಕೇಳಿ.",
        ],
        lines: [
          [
            "ವೈದ್ಯರನ್ನು ನೋಡಬೇಕು.",
            "Vaidyarannu nōḍabēku",
            "I need to see the doctor.",
            "मुझे डॉक्टर से मिलना है।",
          ],
          [
            "ನಿಮಗೆ ಯಾವಾಗ ಸಮಯ ಬೇಕು?",
            "Nimage yāvāga samaya bēku?",
            "When would you like an appointment?",
            "आपको किस समय का अपॉइंटमेंट चाहिए?",
          ],
          [
            "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಸಮಯ ಇದೆಯಾ?",
            "Nāḷe beḷigge samaya ideyā?",
            "Is there an opening tomorrow morning?",
            "क्या कल सुबह कोई समय खाली है?",
          ],
        ],
      },
      {
        id: "describe-a-symptom",
        title: [
          "Describe a simple symptom",
          "एक लक्षण बताएँ",
          "ಒಂದು ಲಕ್ಷಣವನ್ನು ವಿವರಿಸಿ",
        ],
        goal: [
          "Say that you’ve had a headache since yesterday.",
          "बताएँ कि कल से सिर में दर्द है।",
          "ನಿನ್ನೆಯಿಂದ ತಲೆ ನೋಯುತ್ತಿದೆ ಎಂದು ಹೇಳಿ.",
        ],
        lines: [
          [
            "ನನಗೆ ಹುಷಾರಿಲ್ಲ.",
            "Nanage huṣārilla",
            "I don’t feel well.",
            "मेरी तबीयत ठीक नहीं है।",
          ],
          [
            "ಏನು ತೊಂದರೆ?",
            "Ēnu tondare?",
            "What’s the problem?",
            "क्या परेशानी है?",
          ],
          [
            "ನಿನ್ನೆಯಿಂದ ತಲೆ ನೋಯುತ್ತಿದೆ.",
            "Ninneyinda tale nōyuttide",
            "I’ve had a headache since yesterday.",
            "कल से मेरे सिर में दर्द है।",
          ],
        ],
      },
      {
        id: "confirm-a-date",
        title: [
          "Confirm a date and time",
          "तारीख़ और समय पक्का करें",
          "ದಿನ ಮತ್ತು ಸಮಯ ಖಚಿತಪಡಿಸಿ",
        ],
        goal: [
          "Check whether the appointment is on Friday at ten.",
          "पूछें कि अपॉइंटमेंट शुक्रवार को दस बजे है या नहीं।",
          "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಶುಕ್ರವಾರ ಹತ್ತು ಗಂಟೆಗೆ ಇದೆಯೇ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಯಾವಾಗ?",
            "Nanna apāyiṇṭmeṇṭ yāvāga?",
            "When is my appointment?",
            "मेरा अपॉइंटमेंट कब है?",
          ],
          [
            "ಶುಕ್ರವಾರ ಬೆಳಿಗ್ಗೆ.",
            "Śukravāra beḷigge",
            "Friday morning.",
            "शुक्रवार सुबह।",
          ],
          [
            "ಶುಕ್ರವಾರ ಹತ್ತು ಗಂಟೆಗಾ?",
            "Śukravāra hattu gaṇṭegā?",
            "Friday at ten?",
            "शुक्रवार को दस बजे?",
          ],
        ],
      },
      {
        id: "ask-for-urgent-help",
        title: [
          "Ask someone to call for help",
          "किसी से मदद बुलाने को कहें",
          "ಸಹಾಯಕ್ಕಾಗಿ ಕರೆ ಮಾಡಲು ಕೇಳಿ",
        ],
        goal: [
          "Ask the other person to call an ambulance.",
          "सामने वाले से एम्बुलेंस बुलाने को कहें।",
          "ಆಂಬುಲೆನ್ಸ್‌ಗೆ ಕರೆ ಮಾಡಲು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ದಯವಿಟ್ಟು ಸಹಾಯ ಮಾಡಿ.",
            "Dayaviṭṭu sahāya māḍi",
            "Please help.",
            "कृपया मदद कीजिए।",
          ],
          ["ಏನು ಮಾಡಲಿ?", "Ēnu māḍali?", "What should I do?", "मैं क्या करूँ?"],
          [
            "ಆಂಬುಲೆನ್ಸ್‌ಗೆ ಕರೆ ಮಾಡಿ.",
            "Āmbulens-ge kare māḍi",
            "Call an ambulance.",
            "एम्बुलेंस बुलाइए।",
          ],
        ],
      },
      {
        id: "change-an-appointment",
        title: [
          "Change an appointment",
          "अपॉइंटमेंट बदलें",
          "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬದಲಿಸಿ",
        ],
        goal: [
          "You can’t make it today. Take the eleven o’clock slot tomorrow.",
          "आज नहीं आ सकते। कल ग्यारह बजे का समय लें।",
          "ಇವತ್ತು ಬರಲು ಆಗುವುದಿಲ್ಲ. ನಾಳೆ ಹನ್ನೊಂದು ಗಂಟೆಯ ಸಮಯ ಒಪ್ಪಿಕೊಳ್ಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ಇವತ್ತು ಬರಲು ಆಗುವುದಿಲ್ಲ.",
            "Ivattu baralu āguvudilla",
            "I can’t come today.",
            "मैं आज नहीं आ सकता/सकती।",
          ],
          [
            "ನಾಳೆ ಹನ್ನೊಂದು ಗಂಟೆಗೆ ಬರಬಹುದಾ?",
            "Nāḷe hannondu gaṇṭege barabahudā?",
            "Can you come tomorrow at eleven?",
            "क्या आप कल ग्यारह बजे आ सकते हैं?",
          ],
          [
            "ಸರಿ, ನಾಳೆ ಹನ್ನೊಂದು ಗಂಟೆಗೆ ಬರುತ್ತೇನೆ.",
            "Sari, nāḷe hannondu gaṇṭege baruttēne",
            "Okay, I’ll come tomorrow at eleven.",
            "ठीक है, मैं कल ग्यारह बजे आऊँगा/आऊँगी।",
          ],
        ],
      },
    ],
  },
  {
    id: "repair",
    title: [
      "Keep a conversation going",
      "बातचीत जारी रखें",
      "ಮಾತುಕತೆ ಮುಂದುವರಿಸಿ",
    ],
    icon: "message-reply-outline",
    accent: "#E1E4D8",
    sessions: [
      {
        id: "ask-them-to-repeat",
        title: [
          "Say you didn’t understand",
          "बताएँ कि समझ नहीं आया",
          "ಅರ್ಥವಾಗಲಿಲ್ಲ ಎಂದು ಹೇಳಿ",
        ],
        goal: [
          "Ask the speaker to repeat the address.",
          "पता दोहराने को कहें।",
          "ವಿಳಾಸವನ್ನು ಮತ್ತೆ ಹೇಳಲು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ವಿಳಾಸ ಹೇಳುತ್ತೀರಾ?",
            "Viḷāsa hēḷuttīrā?",
            "Could you tell me the address?",
            "क्या आप पता बताएँगे?",
          ],
          [
            "ಐದನೇ ಮುಖ್ಯ ರಸ್ತೆ, ಹತ್ತನೇ ಮನೆ.",
            "Aidanē mukhya raste, hattanē mane",
            "Fifth Main Road, house ten.",
            "पाँचवीं मेन रोड, मकान नंबर दस।",
          ],
          [
            "ಅರ್ಥವಾಗಲಿಲ್ಲ. ಇನ್ನೊಮ್ಮೆ ಹೇಳುತ್ತೀರಾ?",
            "Arthavāgalilla. Innomme hēḷuttīrā?",
            "I didn’t understand. Could you say it again?",
            "समझ नहीं आया। क्या एक बार फिर कहेंगे?",
          ],
        ],
      },
      {
        id: "confirm-what-you-heard",
        title: [
          "Confirm what you heard",
          "सुनी बात की पुष्टि करें",
          "ಕೇಳಿದ್ದನ್ನು ಖಚಿತಪಡಿಸಿ",
        ],
        goal: [
          "Confirm that the shop closes at eight.",
          "पक्का करें कि दुकान आठ बजे बंद होती है।",
          "ಅಂಗಡಿ ಎಂಟು ಗಂಟೆಗೆ ಮುಚ್ಚುತ್ತದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿ.",
        ],
        lines: [
          [
            "ಅಂಗಡಿ ಯಾವಾಗ ಮುಚ್ಚುತ್ತದೆ?",
            "Angaḍi yāvāga muccuttade?",
            "When does the shop close?",
            "दुकान कब बंद होती है?",
          ],
          [
            "ರಾತ್ರಿ ಎಂಟು ಗಂಟೆಗೆ.",
            "Rātri eṇṭu gaṇṭege",
            "At eight in the evening.",
            "रात आठ बजे।",
          ],
          [
            "ಎಂಟು ಗಂಟೆಗೆ ಮುಚ್ಚುತ್ತೆ, ಅಲ್ವಾ?",
            "Eṇṭu gaṇṭege muccutte, alvā?",
            "It closes at eight, right?",
            "आठ बजे बंद होती है, है ना?",
          ],
        ],
      },
      {
        id: "correct-yourself",
        title: [
          "Correct yourself",
          "अपनी बात सुधारें",
          "ನೀವು ಹೇಳಿದ್ದನ್ನು ತಿದ್ದಿ",
        ],
        goal: [
          "Correct the order from two teas to three.",
          "दो की जगह तीन चाय मँगाएँ।",
          "ಎರಡರ ಬದಲು ಮೂರು ಚಹಾ ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಎರಡು ಚಹಾ ಕೊಡಿ.",
            "Eraḍu cahā koḍi",
            "Two teas, please.",
            "दो चाय दीजिए।",
          ],
          [
            "ಎರಡು ಚಹಾ, ಸರಿನಾ?",
            "Eraḍu cahā, sarinā?",
            "Two teas, right?",
            "दो चाय, सही है?",
          ],
          [
            "ಕ್ಷಮಿಸಿ, ಮೂರು ಚಹಾ ಕೊಡಿ.",
            "Kṣamisi, mūru cahā koḍi",
            "Sorry, three teas, please.",
            "माफ़ कीजिए, तीन चाय दीजिए।",
          ],
        ],
      },
      {
        id: "switch-the-plan",
        title: [
          "Handle an unexpected reply",
          "अनपेक्षित जवाब संभालें",
          "ಅನಿರೀಕ್ಷಿತ ಉತ್ತರಕ್ಕೆ ಪ್ರತಿಕ್ರಿಯಿಸಿ",
        ],
        goal: [
          "The shop is closed. Ask for another one nearby.",
          "दुकान बंद है। पास में दूसरी दुकान पूछें।",
          "ಅಂಗಡಿ ಮುಚ್ಚಿದೆ. ಹತ್ತಿರ ಬೇರೆ ಅಂಗಡಿ ಇದೆಯೇ ಎಂದು ಕೇಳಿ.",
        ],
        lines: [
          [
            "ಈ ಅಂಗಡಿ ತೆರೆದಿದೆಯಾ?",
            "Ī angaḍi teredideyā?",
            "Is this shop open?",
            "क्या यह दुकान खुली है?",
          ],
          [
            "ಇಲ್ಲ, ಇವತ್ತು ಮುಚ್ಚಿದೆ.",
            "Illa, ivattu muccide",
            "No, it’s closed today.",
            "नहीं, आज बंद है।",
          ],
          [
            "ಹತ್ತಿರ ಬೇರೆ ಅಂಗಡಿ ಇದೆಯಾ?",
            "Hattira bēre angaḍi ideyā?",
            "Is there another shop nearby?",
            "क्या पास में कोई दूसरी दुकान है?",
          ],
        ],
      },
      {
        id: "mixed-conversation-check",
        title: [
          "Keep going when plans change",
          "योजना बदले तो बात आगे बढ़ाएँ",
          "ಯೋಜನೆ ಬದಲಾದರೂ ಮಾತು ಮುಂದುವರಿಸಿ",
        ],
        goal: [
          "The café moved. Ask how to get there from the metro station.",
          "कैफ़े दूसरी जगह चला गया है। मेट्रो स्टेशन से वहाँ का रास्ता पूछें।",
          "ಕೆಫೆ ಬೇರೆ ಕಡೆಗೆ ಹೋಗಿದೆ. ಮೆಟ್ರೋ ನಿಲ್ದಾಣದಿಂದ ಅಲ್ಲಿಗೆ ಹೋಗುವ ದಾರಿ ಕೇಳಿ.",
        ],
        recap: true,
        lines: [
          [
            "ಕೆಫೆ ಇನ್ನೂ ಇಲ್ಲೇ ಇದೆಯಾ?",
            "Kephe innū illē ideyā?",
            "Is the café still here?",
            "क्या कैफ़े अब भी यहीं है?",
          ],
          [
            "ಇಲ್ಲ, ಈಗ ಮೆಟ್ರೋ ನಿಲ್ದಾಣದ ಹತ್ತಿರ ಇದೆ.",
            "Illa, īga meṭrō nildāṇada hattira ide",
            "No, it’s near the metro station now.",
            "नहीं, अब यह मेट्रो स्टेशन के पास है।",
          ],
          [
            "ನಿಲ್ದಾಣದಿಂದ ಅಲ್ಲಿಗೆ ಹೇಗೆ ಹೋಗಬೇಕು?",
            "Nildāṇadinda allige hēge hōgabēku?",
            "How do I get there from the station?",
            "स्टेशन से वहाँ कैसे जाएँ?",
          ],
        ],
      },
    ],
  },
] as const satisfies readonly Unit[];

type Session = (typeof curriculum)[number]["sessions"][number];
export type CurriculumDraft = Extract<Session, { lines: readonly Line[] }>;

export function isCurriculumDraft(
  session: Session,
): session is CurriculumDraft {
  return typeof session !== "string";
}

export function curriculumPhraseIds(session: CurriculumDraft) {
  return [
    `${session.id}-opening`,
    `${session.id}-partner`,
    `${session.id}-reply`,
  ] as const;
}
