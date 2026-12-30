# Lingo Quest

A multilingual, game-style language-learning app with Fenn the fox. It is a static web app (installable as a PWA) that can also be wrapped as iOS and Android apps with Capacitor.

## Download and play

- **[Open Lingo Quest in your browser](https://lingo-quest-app-phi.vercel.app/)**
- **[View Android releases](https://github.com/MartinNovak2/lingo-quest/releases)** — direct-install test builds; not Google Play releases.
- [View all Android releases](https://github.com/MartinNovak2/lingo-quest/releases)

To install the APK, download it on your Android device and open the downloaded file. Android may ask you to allow installation from your browser or file manager.

### Use Lingo Quest on iPhone or iPad

Open [Lingo Quest](https://lingo-quest-app-phi.vercel.app/) in **Safari** on your iPhone or iPad. Tap **Share**, then **Add to Home Screen**, and confirm. Lingo Quest will appear on your Home Screen and open in its own app-style window.

This is the installable web app (PWA), not a native App Store or TestFlight release. A native iOS release requires an Apple-signed build uploaded through App Store Connect.

## Features

- **59 languages**, each with 16 beginner words, in a searchable picker. Serbian is available in **both Cyrillic and Latin script**.
- **Starter courses** for every language, with 16 words, plus:
  1. **Basics:** four word lessons and a checkpoint (multiple choice, listening, typing)
  2. **Recall:** the same words again with typing, dictation and match-the-pairs, plus a checkpoint
  3. **Mastery:** mixed lessons with fewer hints and a final boss with only 2 hearts
  4. **Sentences** (Spanish, French, German, Italian, Portuguese, Russian, Japanese, Korean, Mandarin): 24 sentences with sentence building, listening, fill-in-the-blank and multiple choice
  5. **Numbers and colors** (the same nine languages)
- **Hearts, XP, levels, daily goal, day streaks, gems and streak freezes**, plus achievements
- **Practice tab:** prioritised review of missed words, a 30-second speed round and sentence practice where sentence content is available\n- **Translation lab:** translate between your chosen native language and current learning language using free community translation providers
- **Video calls:** start a call, share a 6-character code and practice speaking with a friend (peer to peer, see below)
- Lessons and saved progress work offline; translation, account sync and video calls need an internet connection. No account is required to start.

## Run it

    npx serve web

Progress is stored in the browser's `localStorage`.

## Deploy the web app (Vercel)

Import the repository in Vercel, set **Root Directory** to `web`, framework preset **Other**, and leave the build settings empty. Vercel serves the files with Brotli compression.

## Build the iOS and Android apps

You need Node.js 20 or newer, plus Xcode on a Mac for iOS and Android Studio for Android.

    npm install
    # edit "appId" in capacitor.config.json first: a reverse-domain id you own, e.g. com.yourname.lingoquest.
    # It is permanent once the app is published.
    npm run build       # minified bundle in dist/ (this is what the apps ship)
    npx cap add ios
    npx cap add android
    npm run assets      # icons from ./assets
    npm run sync        # builds, then copies dist/ into the native projects
    npm run ios         # opens Xcode: set your team, then Product > Archive
    npm run android     # opens Android Studio: Build > Generate Signed Bundle (.aab)

Store listing text and a privacy-policy template are in `store/`. Apple and Google each require their own developer account, and Apple may reject apps that feel like a plain website, so review its current guidelines before submitting.

## Older Android versions

- **The native Android build uses Capacitor 7 and supports Android 6.0+ (API 23+).** Android 5.x is not supported by this Capacitor major version. The web/PWA version can run on older browsers only when their WebView supports the JavaScript features used by the app; the production site now serves a transpiled Chrome 55-compatible bundle for older Android 7-era WebViews.
- The web code is compiled for Chrome 55 and newer WebViews (`npm run build`), and has fallbacks for flexbox `gap`, `aspect-ratio`, `conic-gradient`, safe-area insets and Unicode regular expressions. Only long-established emoji are used so they render on older Android versions.
- Android System WebView updates through Google Play, so most old phones run a recent engine. A device whose WebView is older than Chrome 55 may not run all features; update Android System WebView where the device supports it.
- Video calls need WebRTC, which needs Chrome 56 or newer, and camera and microphone permissions (below).

## App size

The web files are about 73 KB (about 32 KB compressed), and `npm run build` prints exact numbers. Most of an Android app's size is the Capacitor runtime, not these files. To keep the store build small:

- Upload an **Android App Bundle (.aab)**, so Google Play delivers only what each device needs.
- In `android/app/build.gradle`, in `buildTypes { release { ... } }`, set `minifyEnabled true` and `shrinkResources true`.
- Keep the generated icon and splash artwork simple (the sources in `assets/` are flat colors).

## Video calls

Calls use [PeerJS](https://peerjs.com) (WebRTC). The library is loaded from unpkg only when you open a call, pinned to an exact version with a Subresource Integrity hash. Your code is registered with the free public PeerJS signaling server, and media flows directly between the two devices. There is no TURN relay, so a call may fail on some strict networks. For production use, run your own PeerJS server and a TURN server. Calls are by invite code only, with no matching with strangers.

To use calls in the native apps, add camera and microphone permissions after `npx cap add`:

- **iOS:** in `ios/App/App/Info.plist` add `NSCameraUsageDescription` and `NSMicrophoneUsageDescription` with a short explanation.
- **Android:** in `android/app/src/main/AndroidManifest.xml` add `CAMERA`, `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS` permissions.

## Languages and accuracy

Each language has the same 16 words, plus 10 numbers and colors and 24 sentences for the nine sentence languages. The words were not reviewed by native speakers, so corrections are very welcome. Data lives in `web/data*.js`:

    code: ['Name', 'flag emoji', 'BCP-47 voice code', 'word1|word2|...|word16', 'optional romanization, same order']

Serbian is written once, in Cyrillic, and the Latin script is generated by an exact letter-for-letter mapping in `web/data4.js`, so the two always match.

Run `npm install && npm test` to check that every language is complete and to play lessons in a headless browser (jsdom). Spoken audio uses the device's built-in speech voices, so some languages may be silent on some devices.

## License

MIT, see `LICENSE`.
