import type { PhraseId } from "./conversations";

// Static Metro asset IDs are included in the app binary. Absent IDs keep the
// phrase readable and leave playback unavailable until its recording is added.
export const referenceAudio: Readonly<Partial<Record<PhraseId, number>>> = {
  hello: require("@/assets/audio/mitra/hello.wav"),
  how: require("@/assets/audio/mitra/how.wav"),
  fine: require("@/assets/audio/mitra/fine.wav"),
  tea: require("@/assets/audio/mitra/tea.wav"),
  sugar: require("@/assets/audio/mitra/sugar.wav"),
  noThanks: require("@/assets/audio/mitra/no-thanks.wav"),
  "hometown-partner": require("@/assets/audio/mitra/where-from.wav"),
  fromBengaluru: require("@/assets/audio/mitra/from-bengaluru.wav"),
  "hometown-opening": require("@/assets/audio/mitra/nice-to-meet.wav"),
  meToo: require("@/assets/audio/mitra/me-too.wav"),
  yesSugar: require("@/assets/audio/mitra/yes-sugar.wav"),
  withSugar: require("@/assets/audio/mitra/with-sugar.wav"),
  withoutSugar: require("@/assets/audio/mitra/without-sugar.wav"),
  "ask-for-bill-partner": require("@/assets/audio/mitra/anything-else.wav"),
  glassWater: require("@/assets/audio/mitra/glass-water.wav"),
  twentyRupees: require("@/assets/audio/mitra/twenty-rupees.wav"),
  hereThanks: require("@/assets/audio/mitra/here-thanks.wav"),
  "introductions-opening": require("@/assets/audio/mitra/hello.wav"),
  "introductions-partner": require("@/assets/audio/mitra/introductions-partner.wav"),
  "introductions-reply": require("@/assets/audio/mitra/introductions-reply.wav"),
  mitraIntroducesRavi: require("@/assets/audio/mitra/mitra-introduces-ravi.wav"),
  "hometown-reply": require("@/assets/audio/mitra/hometown-reply.wav"),
  "hometown-now-question": require("@/assets/audio/mitra/hometown-now-question.wav"),
  "hometown-now-reply": require("@/assets/audio/mitra/hometown-now-reply.wav"),
  "hometown-mysuru-question": require("@/assets/audio/mitra/hometown-mysuru-question.wav"),
  "hometown-mysuru-reply": require("@/assets/audio/mitra/hometown-mysuru-reply.wav"),
};
