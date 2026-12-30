# NudiSanga

**Offline conversation practice for everyday Kannada.** Earlier builds were called Kannada Daily.

NudiSanga teaches Kannada with explanations in English, Hindi, or Kannada. Study through 40 draft sessions across eight units, from first greetings and ordering tea to shopping, commuting, and making appointments. Save useful phrases, rehearse both sides of a scenario in **Speak**, and revisit difficult lines in **Review**.

## Try it

- Get the signed APK from [NudiSanga Releases](https://github.com/kushalar03/nudisanga/releases).
- For a quick speech check, open **First hellos**, **At the tea stall**, or **Order for two** in a native build, enable airplane mode with Wi-Fi off, and try **Reply in Kannada**.
- This release provides an Android APK. The iOS source is included in the repo. Installing on a physical iPhone requires a separately signed device build.

Lesson text, English and Hindi meanings, and reference audio are bundled. Five lessons support locally checked spoken replies. Lesson clips play at normal and slow speeds, and all 133 Phrasebook entries have offline audio. **Speak** supports local recording and replay on mobile. Guest progress is stored on the device. Optional account sync uses a separate HTTPS service.

## Develop locally

Use Node.js 24 and pnpm 9. Native development also requires the Android SDK and a compatible JDK, or Xcode and CocoaPods on macOS.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm exec expo start --web
```

The web preview supports the lesson and choice flows. Use a native app to test microphone capture and on-device recognition.

### Native builds

```sh
python3 scripts/fetch-kannada-model.py
pnpm exec expo run:android
pnpm exec expo run:ios
```

The setup script restores the pinned INT8 Kannada model and checks its SHA-256 against the version used by the app. The download is a build-time step. Installed lessons and recognition work with the bundled files. Android and iOS share the same model assets.

The checked-in native projects contain custom speech and packaging configuration. For a signed Android guest build, set `KANNADA_OFFLINE_GUEST=1` and point `KANNADA_ANDROID_SIGNING_DIR` to a private directory containing `kannada-daily-release.p12` and `keystore-password`. Run `./gradlew :app:assembleRelease` from `android/`. The guest release manifest removes Android's internet permission. Release keys are managed outside Git.

### Account sync

For an account-enabled native build, set `EXPO_PUBLIC_API_BASE_URL` to the exact HTTPS origin of the NudiSanga account service and leave `KANNADA_OFFLINE_GUEST` unset. Use the same origin on Android and iOS. In the app, open **You → Account** to create an account, optionally import progress from the device, and sign in with the same username and password on another device. Lessons and speech use bundled assets. Only account actions and progress sync require a connection.

While signed in, use **Create a recovery code** and save the one-time code privately. To regain access, choose **Reset password** on the sign-in screen and enter your username, the saved code, and a new password. Completing recovery signs out previous sessions and preserves learning progress.

The account service stores progress in SQLite on a persistent volume. See [deployment and account verification](implementation-plan.md#accounts-and-progress) for the service setup and the disposable-account smoke test.

## Project layout

| Path | Purpose |
| --- | --- |
| `app/`, `components/` | Expo Router screens, lesson UI, and Mitra interactions |
| `content/` | Versioned Kannada scenarios, translations, and accepted reply variants |
| `modules/kannada-speech/` | Android and iOS capture and ONNX recognition |
| `android/`, `ios/` | Native builds and platform configuration |
| `server/`, `shared/` | Optional account service and shared progress format |
| `tests/` | Dialogue, review, and account tests |

The [implementation plan](implementation-plan.md) describes the curriculum, language review, speech validation, and account deployment. The [curriculum audit](curriculum-audit.md) records the baseline used to plan guided practice and independent recall.

## Licensing and attribution

The original software source code and associated developer documentation are available under the [MIT License](LICENSE). The license scope excludes the project name and logo, curriculum content, illustrations, audio recordings, and model artifacts. [Speech attribution](modules/kannada-speech/ios/Resources/model-attribution.txt) records the recognition model, frontend, and synthetic reference audio sources. Third-party components and models retain their original licenses.
