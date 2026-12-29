# Kannada Daily architecture and design

## Visual system

The app uses parchment surfaces, deep teal actions and type, and small terracotta and ochre accents. An original clay myna accompanies each conversation. The icon combines a myna profile and a speech bubble using a full-bleed 1024 px square sRGB PNG. The iOS system provides the mask. Android uses separate adaptive foreground, background, and monochrome assets. [Apple app icon guidance](https://developer.apple.com/design/human-interface-guidelines/app-icons)

The hero background and coach travel at different rates while scrolling. The foreground moves with a horizontal swipe and settles when released. Primary actions compress during a press and spring back on release. On Learn the coach opens a dedicated bottom sheet. In an exercise it reveals a hint inline so the learner remains in the task. Tapping arrows can replace swiping, and system Reduce Motion pauses spatial effects. [Play Spatial Card Gyroscope](https://60fps.design/shots/play-spatial-card-gyroscope) · [Spielwerk Splash Cards](https://60fps.design/shots/spielwerk-splash-cards-scale-animation) · [Air India Parallax Card Scroll](https://60fps.design/shots/air-india-parallax-card-scroll)

## App and data flow

The shared Expo, React Native, TypeScript, and Expo Router client loads reviewed scenario content by stable ID. AsyncStorage stores local learner progress. Expo Audio supports mobile recording and self-review and will play the approved media packs. The starter server is independent of the learning flow.

The myna coach reads the current scenario and the local mistake queue. Context, recovery phrases, and exercise hints come from bundled content in the selected explanation language, with Hindi context retained. The rehearsal turn cue comes from the lesson’s speaker assignment. The two introductory scenes also offer offline voice replies in a custom iOS build. The local Expo module owns the temporary microphone capture, packaged IndicConformer model, and CPU inference. The app checks recognized Kannada against the reply intent and retains a choice-based fallback.

The [implementation plan](implementation-plan.md) covers audio and speech model choices, who owns the content, and the milestone and device checks for the iOS rollout.

## Mascot asset provenance

The built-in ImageGen tool created [the transparent myna](assets/images/myna-coach.png) with the following prompt.

> Use case: stylized-concept. Production transparent cutout for a premium Kannada conversation iOS app. One charming common myna bird, three-quarter view facing right, as a refined matte ceramic / hand-sculpted clay figurine. Compact charcoal-teal head and dark ink-teal chest with a warm chestnut terracotta wing, ochre eye patch and beak, and subtle tiny yellow feet. Calm observant expression, graphically strong silhouette, rounded natural bird proportions, minimal sculpted details, no clothes or props. Premium editorial collectible object photographed under broad softbox light from upper left, softly shaded dimensional surfaces, no floor and no ground shadow. Centered full-body portrait, square canvas, bird fills roughly 85% of the image with safe padding. Real alpha transparency around the cutout. No text, symbols, rings, platform, frame, or watermark.
