# Product requirements — Kannada Daily

## Product goal
Help adult beginners build confidence in practical, day-to-day spoken Kannada through short lessons and realistic conversations. Kannada is the only target language. Instructions, grammar notes and translations are available in English, Hindi, or Kannada, selected by the learner. Taught phrases retain Hindi and English meanings alongside Kannada script.

## Platforms
- One product for Android and iOS, built from a shared Expo/React Native codebase.
- Portrait-first, thumb-friendly layouts with appropriate controls and text wrapping on small phones.

## Required UI pages
- **Onboarding:** introduce the learning companion, let the learner name it, and select English, Hindi, or Kannada explanations.
- **Learn:** daily goal, next practical dialogue, guide prompt, progress and a clear lesson CTA.
- **Path:** a visible progression through real-life situations, with current, completed and upcoming lessons.
- **Lesson:** short listening/meaning/response steps, contextual dialogue, feedback and completion/reward state.
- **Practice:** guided everyday roleplay that helps the learner speak both sides of a conversation.
- **Phrases:** saved Kannada lines grouped by context, with romanization and explanation.
- **You/Profile:** guide name, explanation language, daily goal and learner progress.
- Persistent bottom navigation connects Learn, Path, Practice, Phrases and You.

## Learning experience
- Progress from greetings and introductions into useful daily exchanges.
- Short lessons cover useful words, phrases, sentence patterns and only the grammar needed to speak.
- Listening controls should eventually support repeat and slower playback.
- Speaking practice should invite learners to say practical phrases and provide constructive, dialect-aware feedback.
- Include scenario practice for both sides of everyday exchanges.
- Preserve Kannada script, show romanization as support rather than replacement, and pair meanings with the learner's selected English or Hindi explanation.

## Personalization and motivation
- The learner can name one persistent guide avatar; the name should appear consistently across the app and be editable in profile.
- Daily goal, XP, streak, lesson completion, saved phrases and visible learning progress support practice without overshadowing conversation.
- Onboarding offers English, Hindi, and Kannada explanation choices. Profile contains the daily goal.

## Visual and motion direction
- Use parchment, deep teal, terracotta, and small ochre accents. Use the ceramic myna as an interactive conversation coach with localized contextual help.
- Let the stage layers move at separate rates as the learner scrolls. Follow horizontal movement on the foreground and settle with a spring. Compress buttons lightly while pressed and open coaching help as a compact sheet.
- Follow system Reduce Motion. Keep buttons available for every swipe action.

## Content quality and safety
- Instructional content must be natural, context-tagged and reviewed by Kannada-fluent educators; label formality, region/dialect and alternatives when relevant.
- English and Hindi explanations must preserve meaning/context and should not be produced by blindly translating each other.
- Audio and pronunciation-feedback quality must be validated with speakers of the chosen Kannada variety before release.
- AI may draft candidate vocabulary/dialogue and flag inconsistencies, but cannot publish lessons without Kannada and English/Hindi human review.

## Prototype scope and next release

- Four draft scenarios run on bundled content. The guide name, language, goal, bookmarks, completed lessons, streak activity, and mistakes are stored locally.
- Speaking practice supports recording and self-playback on mobile. Approved reference narration, transcription, and validated pronunciation feedback are future work.
- The companion uses layered vector artwork and perspective animation. A true 3D mesh is an optional production enhancement.

See the [implementation plan](implementation-plan.md) for priorities and acceptance checks.
