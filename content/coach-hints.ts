import { tr, type Localized, type PhraseId } from "./conversations";

export const answerHints: Partial<Record<PhraseId, Localized>> = {
  fine: tr(
    "Listen for a reply about feeling well. Take it in two beats, cennāgi · iddēne.",
    "हाल ठीक होने वाला जवाब चुनें। इसे दो हिस्सों में बोलें: ಚೆನ್ನಾಗಿ · ಇದ್ದೇನೆ।",
    "ಚೆನ್ನಾಗಿರುವುದನ್ನು ಹೇಳುವ ಉತ್ತರವನ್ನು ಆರಿಸಿ. ‘ಚೆನ್ನಾಗಿ · ಇದ್ದೇನೆ’ ಎಂದು ಎರಡು ಭಾಗಗಳಲ್ಲಿ ಹೇಳಿ.",
  ),
  noThanks: tr(
    "You’re turning down the sugar. Look for the reply that politely says no.",
    "आपको चीनी नहीं चाहिए। विनम्रता से मना करने वाला जवाब चुनें।",
    "ನಿಮಗೆ ಸಕ್ಕರೆ ಬೇಡ. ವಿನಯದಿಂದ ಬೇಡ ಎನ್ನುವ ಉತ್ತರವನ್ನು ಆರಿಸಿ.",
  ),
  take: tr(
    "You’ve made your choice. Look for the line that tells the seller you’ll buy this one.",
    "आपने चीज़ चुन ली है। दुकानदार को बताने वाला जवाब चुनें कि आप यही लेंगे।",
    "ನೀವು ವಸ್ತುವನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಿ. ಇದನ್ನೇ ಕೊಳ್ಳುವಿರಿ ಎನ್ನುವ ಉತ್ತರವನ್ನು ಆರಿಸಿ.",
  ),
  repeat: tr(
    "You missed the directions. Ask the person to say them one more time.",
    "रास्ता समझ नहीं आया। सामने वाले से एक बार फिर कहने को कहें।",
    "ನಿಮಗೆ ದಾರಿ ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಇನ್ನೊಂದು ಸಲ ಹೇಳಲು ಕೇಳಿ.",
  ),
};
