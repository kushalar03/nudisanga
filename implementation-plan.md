# NudiSanga implementation plan

**Outcome.** A learner can begin, sustain, and close a short everyday conversation in Kannada. Ship first for iPhone, then certify the shared Expo app on Android. Kannada remains the target in all modes. English, Hindi, and Kannada are explanation choices. Every taught line carries Kannada script, transliteration, English meaning, and Hindi context. Kannada mode supports heritage speakers and learners who already read the script.

## Current prototype

The Android curriculum beta expands the original four lessons into eight units with 40 playable sessions and 120 phrase records. Each unit ends with a contextual scenario check. Learners can practice the new lessons using the conversation, recall, saving, and progress flows. The ceramic myna offers scenario hints and cues turns in Speak. Mobile practice includes local record and replay.

Settings, bookmarks, first-completion XP, streaks, and missed answers persist on-device. Practice works without an account, and account sign-in and sync are optional. The conversation beta includes 25 bundled synthetic speech clips with normal and pitch-corrected 0.75× playback. The four voice-enabled lessons use offline recognition in a custom native build. Other scenes use text, choice-based recall, and local rehearsal. The phrase text and bilingual explanations are first-party drafts awaiting independent review. Publication also needs reviewed audio for the expanded course and physical-device validation.

The original Android build covers **four days** at one lesson per day. The curriculum beta covers **40 sessions**, or about six weeks at one session per day. The Android conversation beta adds **Exchange names** and **Where you’re from** to Greetings and the tea stall. Each of these four sessions has three offline spoken reply turns.

| Coach function | Release |
| --- | --- |
| Explain when to use a phrase, offer a lesson hint, bring back a missed phrase, and open the corresponding rehearsal | Prototype |
| Model each line at normal and slow speed, pause for the learner, and demonstrate both roles through licensed bundled audio | iOS beta |
| Handle “say it again” or “what does that mean?”, accept common spoken intents locally, and offer a second way to reply | Local speech pilot |
| Select the next useful scenario from due reviews and successful recalls with simple local rules | After beta |
| Give targeted pronunciation coaching | Only after the mistakes the app flags match independent evaluations by Kannada speakers |

## Offline speech pilot

The course workflow keeps playback separate from text and review. Each phrase has a stable ID, Kannada script, romanization, English meaning, and Hindi meaning. The two multi-turn pilots use 17 bundled 24 kHz mono voice clips. Expo Audio plays the same recording at 1× or 0.75× with pitch correction. Neither rate calls a speech service, downloads a device voice, nor requests microphone permission. Microphone record/replay remains a separate opt-in interaction.

The Android phone test flagged inaccurate pronunciation in the synthetic reference audio. The next content update should replace the six greeting and tea-stall clips with consented native-speaker recordings, reviewed against the Kannada script at both playback speeds. Keep the existing phrase IDs and apply the same audio review to each new lesson before publishing. Let the independent Kannada reviewer approve regional or conversational alternatives explicitly.

The updated Android test uses the Anu voice from the official [AI4Bharat Indic Parler-TTS checkpoint](https://huggingface.co/ai4bharat/indic-parler-tts/tree/660bc53c64ae83150613264111708a0465211237), rendered locally from the six existing Kannada lines. Both Anu and Suresh were evaluated through the offline recognizer for missing or unexpected words. The selected Anu clips use seed 42 for greetings and the sugar question, and seed 101 for the order and polite refusal. The pilot recognizer transcribed the tea line with a shorter spelling for the word for tea. A Kannada reviewer still needs to assess the speech, especially the tea line, question intonation, vowel length and retroflex consonants at both playback speeds. The recognizer check does not certify pronunciation. The test build bundles only the selected WAVs. Test playback, valid replies, opposite-intent replies, and silence on the phone in airplane mode.

The renderer takes the local model snapshot and the local tokenizer snapshot for the model’s description encoder. Use a Python environment with PyTorch and the upstream Parler-TTS library. `VOICE` is `Anu` or `Suresh`. Use a new review directory per voice, then copy the selected clips into `assets/audio/mitra` after listening. Record the checkpoint revision and selected speaker in the release notes.

```sh
node --import tsx -e 'const { phrases } = require("./content/conversations.ts"); process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(phrases).map(([id, phrase]) => [id, phrase.kn]))));' | \
  python scripts/render-mitra-pilot.py "$MODEL_SNAPSHOT" "$DESCRIPTION_TOKENIZER_SNAPSHOT" "$REVIEW_DIR" --voice "$VOICE"
```

The Path follows the eight units below. The app recommends the next incomplete lesson in the first unfinished unit from local progress. After the path is complete it can suggest a conversation that contains a missed phrase. The source text and translation are versioned with the app. The original four lesson IDs and 12 phrase IDs carry forward so saved phrases and completed lessons survive the upgrade. The synthetic audio is pilot material and requires native-speaker review before release.

### Offline Kannada replies

Greetings and the tea stall each have three learner reply turns in a custom iOS or Android build. Mitra plays a bundled prompt, records at most eight seconds per reply, and shows recognized Kannada with feedback. The tea stall accepts either sugar preference and plays the matching acknowledgment before moving on to water and payment. Each turn checks a curated set of natural replies and spelling variants. Low-confidence or empty results invite a retry. Choice-based replies follow the same dialogue when the learner prefers them, the microphone permission is denied, or the module is absent.

The local Expo module loads the bundled OpenVoiceOS Kannada IndicConformer INT8 CTC model, the NeMo 80-bin frontend, and a tokenizer vocabulary through ONNX Runtime 1.24.3. The installed app processes audio on the CPU with no model fetch or API call. The model adds about 131 MiB to the uncompressed app assets. iOS deletes its temporary reply file when processing finishes or recording is cancelled. Android holds reply audio in memory and clears the capture buffers when done. On first use Android prepares a private copy of the weights from the APK. Model scores guide when to ask for a retry. Phrase matching does not grade pronunciation.

Build and install with **pnpm exec expo run:ios --device** on a Mac with full Xcode and CocoaPods. The dependency install and first native build can require internet access. Expo Go and the browser preview use the choice fallback. Validate the installed build in airplane mode with multiple Kannada speakers, including recording permission denial, cancellation, short or silent replies, interruptions, and answers that reverse the intent.

For an Android APK that starts without Metro, run **pnpm exec expo prebuild --platform android**, then **cd android && ./gradlew :app:assembleRelease** with a configured Android SDK and JDK. The generated project signs this test build with a debug key. The default APK is **android/app/build/outputs/apk/release/app-release.apk**. Install it using **adb install -r app-release.apk** or open the APK on the phone. Allow microphone access while using NudiSanga. Close the app before turning on airplane mode to test a cold launch. Check that Wi-Fi is off.

| Scene | Speak after Mitra’s question | Expected feedback |
| --- | --- | --- |
| First hellos | ಚೆನ್ನಾಗಿದ್ದೇನೆ. (I’m doing well.) | The transcript is displayed and the lesson accepts the reply. |
| First hellos, follow-ups | ಬೆಂಗಳೂರಿನಿಂದ. (From Bengaluru.) Then ನನಗೂ ಸಂತೋಷವಾಯಿತು. (Nice to meet you too.) | Both turns accept the reply and the last one completes the lesson. |
| At the tea stall, sugar | ಬೇಡ, ಧನ್ಯವಾದಗಳು. (No, thank you.) or ಸಕ್ಕರೆ ಬೇಕು. (I want sugar.) | Both replies are accepted. Mitra confirms the preference it heard. |
| At the tea stall, follow-ups | ನೀರು ಕೊಡಿ. (Water, please.) Then ಇಪ್ಪತ್ತು ರೂಪಾಯಿ, ತಗೊಳ್ಳಿ. (Here’s twenty rupees.) | The replies advance the order through payment. |
| At the tea stall, water | ಸಕ್ಕರೆ ಬೇಕು. (I want sugar.) | The app shows the transcript and asks for a reply about water. |
| Either scene | No speech | The app asks the learner to retry or choose a reply. |
| Exchange names | ನನ್ನ ಹೆಸರು ಆಶಾ. Then ಚೆನ್ನಾಗಿದ್ದೇನೆ. Then ನನಗೂ ಖುಷಿಯಾಯಿತು. | Mitra introduces Ravi after the first reply and accepts the closing. |
| Where you’re from | ಮೈಸೂರಿನಿಂದ. Then ಈಗ ಬೆಂಗಳೂರಲ್ಲಿ ವಾಸ ಮಾಡ್ತೀನಿ. Then ಮೈಸೂರು ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ. | Each turn advances. Giving your current city during the hometown question invites a retry. |

The conversation beta adds eight mono 24 kHz clips rendered locally in the same Indic Parler-TTS Anu voice. The two new sessions reuse an existing greeting and other matching lines. The new replies use the existing phrase matcher with lesson-specific variants. Native-speaker review and phone testing are still pending.

## Required learning loop

| Priority | Feature | Delivery |
| --- | --- | --- |
| Initial iOS release | Scenario path and short lessons | Teach one outcome per 3–5 minute lesson, such as asking a price and replying. End each unit with an unfamiliar version of the situation. |
| Initial iOS release | Listening and active recall | Add native-speaker audio, normal and slow playback, listening comprehension, word ordering, typed answers with reviewed variants, and speech recall. |
| Initial iOS release | Guided roleplay | Use branching dialogue with accepted intents and reviewed replies. At a tea stall, greet, order, answer the sugar question, pay, and thank. Let learners practice both roles and use repair lines such as “Could you repeat that?” |
| Initial iOS release | Review and retention | Implemented in **Speak → Review**. Practiced phrases are due the next day, then at 3, 7 and 14-day intervals after successful recall. Missed phrases can be tried again today. Learners recall a line before revealing the Kannada, and existing mistake queues carry forward. |
| Initial iOS release | Motivation and access | Keep XP, streaks, flexible goals, completion feedback, local opt-in reminders, replay, and placement or lesson skipping. Validate VoiceOver, Dynamic Type, Reduce Motion, and large touch targets. |
| After offline speech evaluation | Speech feedback | Offer optional local transcription and feedback on recognized intent. Add pronunciation feedback only after separate human-rated validation. |
| After core retention | Social features | Consider friends, leagues, shared goals, and synced progress once the conversation loop is working. These features require accounts and a service. |

Target **40 practice days for the first public release**, with eight units of four short lessons and one scenario check each. At one session a day, this is about six weeks. Plan for about 120 reusable phrases and 5–10 minutes per session including review. Start with everyday polite Kannada used in Bengaluru. Label regional, informal, and code-switched alternatives. Kannada placement can begin with short Kannada instructions and fewer introductory drills.

| Days | Unit | Four lesson outcomes and scenario check |
| --- | --- | --- |
| 1–5 | First conversations | Greet and close politely, exchange names and where you are from, answer a small-talk question, ask someone to repeat or slow down. Meet a new neighbor. |
| 6–10 | Tea stall and eating out | Order and specify quantity, answer a follow-up, state a preference or dietary restriction, ask for the bill and pay. Handle a changed order. |
| 11–15 | Shopping and payments | Ask price and quantity, compare and choose, ask about payment or change, correct a wrong item. Buy groceries within a budget. |
| 16–20 | Directions and transport | Ask for a landmark, confirm turns and distance, ask about buses or metro stops, check destination or fare with an auto driver. Find a new route. |
| 21–25 | Home and neighborhood | Explain where you live, greet neighbors, coordinate a delivery, report a household issue and agree on a repair time. Guide someone to your building. |
| 26–30 | Work and small talk | Introduce your role, make a polite request, agree on a time, respond to an invitation or reschedule. Arrange a meeting. |
| 31–35 | Appointments and practical help | Book an appointment, explain a simple problem or symptom, clarify a date and time, ask for urgent help. Change an appointment and confirm the details. |
| 36–40 | Conversation repair and mixed practice | Say you did not understand, confirm the meaning, rephrase or correct yourself, handle an unexpected reply. Complete a mixed roleplay without prompts. |

Reuse numbers, time, quantities, polite requests and clarification across units. Each unit needs a listening activity, recall, both roleplay roles, a realistic follow-up, and at least one reviewed alternate reply. Schedule review alongside new material using local progress and missed intents. Expand after launch with phone calls and messages, services and forms, travel and hotels, social occasions, and regional listening variants.

Have a Kannada speaker score an unseen roleplay at baseline and after the course. Assess goal completion, sustained follow-up, and recovery from misunderstanding. Repeat the check after seven days. Use streaks to measure practice consistency and the roleplay to measure conversation.

## Knowledge sources and translation owners

| Material | Source |
| --- | --- |
| Modern spoken Kannada | Commission original dialogues and native recordings. Record two speakers of the baseline variety initially. Add tagged regional examples and obtain written rights for distribution. Obtain distinct permission for any training or synthetic voice use. |
| Vocabulary and spelling | Use Kittel’s 1894 dictionary as a historical reference. Verify contemporary usage with native speakers and current sources. The later revised edition carries a separate copyright notice. Check edition and digitization rights before redistributing text. [Original scan](https://opendigi.ub.uni-tuebingen.de/opendigi/CiXIV80a) · [Revised edition notice](https://dsal.uchicago.edu/dictionaries/kittel/) |
| Context and explanations | Author original Kannada usage notes and natural English and Hindi explanations from the same approved intent. Track register, region, setting, and alternate responses in a shared style guide. |
| Research and testing | AI4Bharat IndicVoices is a candidate for pronunciation research or ASR benchmarks after confirming dataset, speaker, and subset rights. Keep evaluation speakers disjoint from any training data. [IndicVoices](https://github.com/AI4Bharat/IndicVoices) |

The **Kannada language lead** owns the spoken line, accepted variants, script, romanization, and register. A **Kannada–Hindi bilingual editor** writes idiomatic Hindi from the approved Kannada context. A **Kannada–English bilingual editor** writes the English meaning and usage note. An **independent bilingual reviewer** checks both explanations against the Kannada and listens for audio mismatches. A **voice talent and producer** record speech. The **curriculum lead** signs off on lesson goals and publishes content. A small team can combine roles while retaining independent review.

Keep a versioned spreadsheet or structured JSON authoring file. Store an immutable phrase ID, scenario and turn IDs, intent, script, transliteration, English and Hindi meanings, Kannada usage note, register, region, accepted alternatives, audio identifiers, rights, reviewer IDs, and revision. Check required translations, valid dialogue edges, approval flags, duplicate IDs, and audio files during the build. Preserve phrase IDs through text corrections so bookmarks and review history survive updates.

## Technical stack

| Layer | Choice |
| --- | --- |
| Mobile | Existing Expo SDK 58, React Native, TypeScript, Expo Router, and safe-area support. Prioritize iPhone portrait with one shared codebase. Use native modules only for OS-specific speech capabilities. |
| Motion  | Native-driver perspective transforms for the existing light UI. Use Reanimated for richer gesture coordination where needed. If adding a true 3D companion later, benchmark a small Blender-authored GLB and native renderer on the minimum iPhone before adopting it. |
| Content and progress | Typed bundled content and AsyncStorage today. Move attempts, review scheduling, and content pack versioning to Expo SQLite as the course grows. Keep releases independent of the starter server. [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) |
| Audio | Expo Audio for bundled M4A, replay, rate control, and local recording. Handle denied permissions, interruptions, Bluetooth routing, and cache cleanup. [Expo Audio](https://docs.expo.dev/versions/latest/sdk/audio/) |
| Verification and distribution | TypeScript, Vitest, and UI flow automation. Test audio and performance on physical phones. Build in Xcode or Android Studio. TestFlight and App Store distribution generally cost US$99/year for Apple Developer Program membership. [Apple enrollment](https://developer.apple.com/help/account/membership/program-enrollment/) |

## Decisions to make after UI approval

| Area | Decision | What remains to verify |
| --- | --- | --- |
| Curriculum | First-party Kannada dialogue is the app’s source of truth. Use historical dictionaries as references and write original English and Hindi contexts from the approved Kannada intent. | Approve the original drafts, confirm the two speakers and editors, and capture usage and distribution rights. No external corpus has been selected for redistribution. |
| Reference audio | Record the reviewed Kannada lines with two native speakers and bundle compressed files. Use a native slow playback mode with pitch preserved. | Sign recording rights, confirm the register and natural speed, normalize audio levels, add clip IDs, and verify headphone, silent-mode, and interruption behavior. |
| TTS | If production needs synthetic drafts, run **AI4Bharat Indic Parler-TTS** on a team workstation and pre-render clips. Its model card lists Kannada support and Apache-2.0. Have reviewers compare drafts with the recorded baseline before approving any lesson audio. [Indic Parler-TTS model card](https://huggingface.co/ai4bharat/indic-parler-tts) | Review dates, numbers, place names, vowel length, retroflex consonants, and honorifics. Evaluate OS Kannada voices only as an optional enhancement after they work in airplane mode on each target. |
| STT | Benchmark **AI4Bharat IndicConformer Kannada 120M hybrid CTC/RNN-T** as the workstation reference. Start the mobile test with the **INT8 CTC** ONNX export from OpenVoiceOS, then compare against the FP32 export on the same clips. Keep the original checkpoint and export conditions in the provenance log. [Original Kannada checkpoint](https://huggingface.co/ai4bharat/indicconformer_stt_kn_hybrid_ctc_rnnt_large) · [OpenVoiceOS export](https://huggingface.co/OpenVoiceOS/ai4bharat-indicconformer-kn-onnx) | Confirm the gated checkpoint terms, export redistribution rights, revision, frontend/tokenizer parity, and accuracy. Use 16 kHz mono PCM and the exact model frontend. Test Android’s on-device recognizer and iOS Speech for Kannada as alternatives only when the specific device confirms offline support. |
| Mobile inference | **ONNX Runtime Mobile CPU first.** The iOS Expo module records 16 kHz PCM and runs recognition in Swift. The Android Kotlin bridge uses the same model and frontend. Profile hardware execution providers only if the tested CPU path misses target. The INT8 variant is bundled in both native pilots. Public release depends on the device and learner gates below. [ONNX Runtime Mobile](https://onnxruntime.ai/docs/get-started/with-mobile.html) | Pin artifact revisions and validate package size, loading latency, peak memory, and thermal performance on physical devices. Keep a self-review fallback on devices outside the support matrix. |
| Translation and coaching | Use approved strings and a deterministic local dialogue graph. Run IndicTrans2 locally for optional translator drafts. Skip a learner-facing LLM in the first release. [IndicTrans2](https://github.com/AI4Bharat/IndicTrans2) | Check locale parity and accepted responses before publishing. Evaluate a local LLM later only if reviewed branching is too restrictive on actual learner dialogues. |

A device-independent offline flow should be release-ready even if recognition takes longer. The learner can hear native reference recordings, rehearse both turns, record and replay their own response, answer using text or choices, and repeat weak phrases. Models and recordings should perform no runtime network requests. A speech model may ship bundled or as an optional pack. If a one-time download is incompatible with the release constraints, use a bundled build or keep speech recognition outside the first release.

## Timeline after UI approval

This is a planning estimate for one mobile engineer, one Kannada curriculum lead, part-time Hindi and English editors, two voice contributors, and access to physical phones. Content review and the speech benchmark can run in parallel. Time starts after the UI is approved and contributor availability is confirmed.

| When | Work | Acceptance check |
| --- | --- | --- |
| Week 1 | Define the first two conversation scenarios, the phrase schema, the style and rights register, an audio manifest, and the minimum device matrix. Establish a test build on iPhone. | Kannada, Hindi, and English editors sign off on sample records and on who approves each release. Verify text size, VoiceOver, Reduce Motion, and the app icon in an installed build. |
| Weeks 2–3 | Produce a vertical slice of 25–30 reviewed lines. Record two speakers, build the first audio pack, and integrate gated listening and record/replay flows. In parallel, create a Kannada ASR test set. | Complete greeting and tea-stall dialogues in airplane mode on a physical iPhone. Listening controls, speech permissions, and persistence survive denial and interruption. |
| Weeks 3–4 | Run reference and mobile ASR benchmarks. Verify INT8 against FP32 and compare opt-in OS recognition where Kannada is actually supported offline. | Name the winning artifact and publish score, size, latency, and tested-device results. If none pass, release the self-review flow. |
| Weeks 4–6 | Review the eight-unit draft, complete the usage notes and audio, and add the review schedule, role graphs and capstone. The lead owns quality and app developers automate manifest validation. | About 120 approved phrase records, audio mapped to phrase IDs, both explanations present, and at least two alternate replies reviewed for important turns. |
| Weeks 6–8 | Run TestFlight and Android testing in parallel. Fix content and audio defects, validate certifications and complete store assets. | On-device verification, airplane mode, translation parity, memory and accessibility checks, and learner completion of an unfamiliar exchange. Store review and any required Play closed testing affect the public release date. |

## Accounts and progress

Guest practice uses local storage and works in airplane mode. Optional username and password accounts use the app's own API. Signed-in progress stays on the device during offline practice and syncs when the API is reachable. Learners can opt in to importing existing guest progress. The service stores account progress in SQLite. Lesson content and voice clips continue to ship in the app bundle. The account server never receives speech recordings.

Build the dedicated account service with `pnpm build:accounts`. Deploy `server/accounts-runtime` with its own frozen dependency lockfile and Node 24, using `pnpm install --ignore-workspace --frozen-lockfile --prod --ignore-scripts`. Use `NODE_ENV=production`, `KANNADA_ACCOUNTS_DB` on a persistent private volume, and `KANNADA_ACCOUNT_ORIGIN` set to the exact HTTPS origin of the account service. Published app builds use that same origin as `EXPO_PUBLIC_API_BASE_URL`. For a browser at a separate same-site origin, explicitly set `KANNADA_ACCOUNT_WEB_ORIGIN`. An Expo web development build may continue to use loopback HTTP with the exact `EXPO_WEB_PREVIEW_URL`. On simultaneous edits, completions are combined, explicit saves and removals are applied, and a day's activity uses the larger recorded total.

For a public deployment, route only the dedicated listener through a TLS proxy running on the same host and set `KANNADA_TRUST_LOCAL_TLS_PROXY=1`. The listener binds to loopback. Configure the proxy to set `X-Forwarded-Proto` from the actual TLS connection and replace incoming `X-Forwarded-For` with the verified client address. The application rejects non-HTTPS account requests in secure mode. Keep the database directory private (`0700`) and the file private (`0600`), owned by the service user. Use an encrypted volume and encrypted SQLite-consistent backups with restricted access. Keep a bounded backup retention period, honor account deletion in the active database, and do not treat deletion as instant erasure from existing backups.

Before declaring a public deployment ready, verify certificate renewal, account restoration and deletion from supported clients, restore a backup into a separate database, and connect rate-limit and service-error monitoring. Keep credentials and tokens out of proxy and app logs, use admin MFA on the hosting account, review the exact deployed dependency lockfile for known advisories, and apply edge abuse controls. The built-in rate limiter assumes a single service instance. Use a shared rate-limit store before operating replicas. Accounts support a one-time recovery code created after confirming the current password. A reset preserves progress, consumes the code, and revokes previous sessions. Device-by-device session management remains a future feature.

Railway is the candidate for a free hosted deployment. Its Free plan can sleep between requests and pause after reaching the usage cap. Use a dedicated project with one account service, an encrypted persistent volume mounted at `/data`, and a single Railway HTTPS domain. Do not attach a TCP proxy or add other services to this private network. In this setup the Railway ingress supplies the original client IP and HTTPS headers. The container refuses to start without the mounted volume and switches to the unprivileged Node user before opening SQLite. [Free plan](https://docs.railway.com/pricing/free-plan) · [Managed encryption](https://docs.railway.com/enterprise/security)

From the project directory run `sh scripts/stage-railway-accounts.sh` and deploy only the printed directory with `railway up <directory> --path-as-root` to the linked account service. Add the mounted volume and generate the domain before deploying. This directory contains only the account runtime and deployment configuration. Start the production database empty. Keep local test accounts and the USB certificate on the Mac.

Run `python3 scripts/check-accounts-host.py https://<public-domain>` after deployment. With a disposable account, the check verifies the certificate, browser origin and cookie policy, sign-in, progress isolation and restore, logout, and deletion. Separately verify HTTP-to-HTTPS redirect, login throttling using a disposable username, and account persistence across a restart. Enable daily volume backups and restore one into an isolated service while the database contains test data only. Record the tested backup retention, confirm who receives alerts, and check that response logs contain no passwords or session tokens. Verify the Android and iOS builds against the public URL before release.

For the USB Android test, `scripts/serve-learning-accounts.ts` accepts `KANNADA_TEST_TLS_CERT`, `KANNADA_TEST_TLS_KEY`, `KANNADA_ACCOUNTS_DB`, and `PORT=3092`. It serves only account endpoints and a health check on Mac loopback. The Android test APK uses `EXPO_PUBLIC_API_BASE_URL=https://localhost:3092` and trusts the test certificate authority only for `localhost`. `adb reverse tcp:3092 tcp:3092` forwards this port over USB. The same local SQLite file preserves accounts and progress across test server restarts. A cable reconnect may require restoring the reverse mapping. Use a publicly trusted HTTPS certificate for distributed builds.

## Play Store and App Store release

The Android conversation beta includes the eight-unit map, all 40 draft sessions, and four offline spoken-reply lessons. Before public release, review the Kannada and English/Hindi meanings, approve reference audio for the course, expand multi-turn activities beyond those four lessons, and validate speech feedback with real learners. Test the new spaced review, map, progress persistence, accessibility and airplane-mode flows on physical Android and iOS devices before the store submissions.

The USB account test build is for local testing. A store release with accounts requires a public HTTPS account service and durable private storage. Users can request permanent deletion from **You → Account → Delete account** or through `/api/learning-account/delete-account` on the account host. Account deletion removes the account, synced progress and server sessions. The Google Play listing needs the live deletion URL, and both stores need a privacy policy covering the production service and its data handling. [Google Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111) · [Apple account deletion](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/)

1. Confirm the final app identifiers under the owner’s Play Console and App Store Connect accounts before creating production listings. Prepare versioning, support and privacy policy URLs, age and content ratings, screenshots and reviewer instructions for trying the offline speech exercises.
2. Audit the shipped client and third-party SDKs for network behavior, microphone use, recording lifecycle and backups. Verify the offline claims and complete Google Play Data safety and Apple App Privacy disclosures from the release build. Confirm redistribution rights and attribution for the recognizer, all recordings and any approved synthetic output. [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/)
3. Produce a signed Android App Bundle with the production upload key and Play App Signing. The local APK targets API 36 and passed initial 16 KB ZIP and arm64 ELF alignment checks. Repeat checks on the signed release bundle and Play-generated APKs, including per-device download size and the exact submission target requirements. Put it on the internal track first. For eligible new personal accounts, schedule a closed test with at least 12 testers continuously opted in for 14 days before applying for production access. [Android App Bundles](https://developer.android.com/guide/app-bundle) · [16 KB compatibility](https://developer.android.com/guide/practices/page-sizes) · [Target SDK](https://support.google.com/googleplay/android-developer/answer/11926878) · [Closed testing](https://support.google.com/googleplay/android-developer/answer/14151465)
4. Install full Xcode, configure distribution signing, audit privacy manifests and required-reason APIs, and archive with the SDK required at submission. Use TestFlight to check iPhone audio routing, interruptions, offline recognition and accessibility. Validate iPad layouts while tablet support is enabled. [Apple submission checklist](https://developer.apple.com/app-store/submitting/) · [Apple SDK minimums](https://developer.apple.com/support/upcoming-requirements/)
5. Release the reviewed course on both stores after the beta checks. Ship later lessons as versioned bundled updates so each installed course works without an external runtime API and saved progress survives updates.

### Draft store listing

**App name** NudiSanga

**Short description** Practice everyday Kannada with English and Hindi explanations.

**App description** Learn the Kannada you’ll use when you meet someone, order tea, shop, or ask for directions. Follow 40 short sessions and check what you’ve learned in eight everyday situations. Save phrases and revisit the replies you find difficult. In the greetings and tea-stall lessons, hear Kannada at normal or slow speed and practice replying aloud. Lessons and the two speech practice scenes work offline.

Capture screenshots from the release candidate showing the Path, Kannada lines with both meanings, and a spoken reply. Review notes should identify the two voice-enabled scenes and explain how to try them in airplane mode. If account sync ships with that build, provide working review access to a dedicated test account and keep its HTTPS service reachable throughout review.

### STT go/no-go

- Collect about 200 consented short clips from at least 20 speakers, including adult beginners, native speakers, acceptable alternate phrasing, accents, quiet rooms, and street or shop noise. Include wrong intents and silence. Keep speakers used to tune thresholds out of the held-out evaluation. Use public Kannada speech as an extra benchmark only after confirming its usage terms. [IndicVoices research data](https://github.com/AI4Bharat/IndicVoices)
- Have two Kannada reviewers label the intended meaning and whether a human would accept the reply. Measure intent acceptance as the primary task metric. Report Kannada character and word error rates alongside it, broken down by speaker group and noise condition.
- Initial product targets are at least 85% acceptance on human-approved replies, at most 5% acceptance of clearly wrong intents, and under 1.5 seconds for the 95th percentile warm result on a 5-second utterance using the minimum supported iPhone in airplane mode. Treat these figures as goals to confirm in the pilot. Track cold-start time, peak memory, and size independently. Target an optional compressed pack at or below 160 MB.
- Show a simple “I heard…” transcript with confirmation or retry. A low-confidence result and unsupported devices fall back to self-review. Automatic pronunciation grading needs a separate, human-scored benchmark.

## Run the project

Use the pnpm version declared in package.json. Run **pnpm install --frozen-lockfile**, then **pnpm check** and **pnpm ios**. The simulator requires full Xcode and an installed iOS simulator runtime. For a signed iPhone build, use **pnpm exec expo run:ios --device** with Xcode and signing configured. The browser preview is **pnpm exec expo start --web**. The learning app requires no starter server.

Motion references. [Play Spatial Card Gyroscope](https://60fps.design/shots/play-spatial-card-gyroscope) · [Spielwerk Splash Cards](https://60fps.design/shots/spielwerk-splash-cards-scale-animation) · [Air India Parallax Card Scroll](https://60fps.design/shots/air-india-parallax-card-scroll)
