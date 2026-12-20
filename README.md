# Lingo Quest

A Duolingo-style language-learning app with a fox mascot named Fenn. It is a dependency-free static web app (installable as a PWA) that can also be wrapped as an iOS and Android app with Capacitor.

## Features

- **58 languages**, each with 16 beginner words, searchable in a language picker
- **Lesson path** with word lessons, a boss round and three **full-sentence lessons** (tap-the-words sentence building, listening and multiple choice) for Spanish, French, German, Italian, Portuguese, Russian, Japanese, Korean and Mandarin
- **Hearts, XP, levels, daily goal, day streaks, gems and streak freezes**, plus achievements
- **Practice tab:** review the words you miss, a 30-second speed round and sentence practice
- **Video calls:** start a call, share a 6-character code, and practice speaking with a friend (peer to peer, see below)
- Works offline (except calls), no account, no ads

## Video calls

Calls use [PeerJS](https://peerjs.com) (WebRTC). The library is loaded from unpkg only when you open a call, pinned to an exact version with a Subresource Integrity hash. Your code is registered with the free public PeerJS signaling server, and media flows directly between the two devices. There is no TURN relay, so a call may fail on some strict networks. For production use, run your own PeerJS server and a TURN server. Calls are by invite code only, with no matching with strangers.

To use calls in the native apps, add camera and microphone permissions after `npx cap add`:

- **iOS:** in `ios/App/App/Info.plist` add `NSCameraUsageDescription` and `NSMicrophoneUsageDescription` with a short explanation.
- **Android:** in `android/app/src/main/AndroidManifest.xml` add `CAMERA`, `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS` permissions.

## Run it

    npx serve web

Then open the printed address. Progress (XP, streak, finished lessons) is stored in the browser's `localStorage`.

## Deploy the web app (Vercel)

Import the repository in Vercel, set **Root Directory** to `web`, framework preset **Other**, and leave the build settings empty.

## Build the iOS and Android apps

You need Node.js, plus Xcode on a Mac for iOS and Android Studio for Android. See the Capacitor docs for current version requirements.

    npm install
    # edit "appId" in capacitor.config.json first: a reverse-domain id you own, e.g. com.yourname.lingoquest.
    # It is permanent once the app is published.
    npx cap add ios
    npx cap add android
    npm run assets      # icons and splash screens from ./assets
    npx cap sync
    npm run ios         # opens Xcode: set your team, then Product > Archive
    npm run android     # opens Android Studio: Build > Generate Signed Bundle (.aab)

Store listing text and a privacy-policy template are in `store/`. Apple and Google each require their own developer account, and Apple may reject apps that feel like a plain website, so review its current guidelines before submitting.

## Languages and accuracy

Each language has the same 16 words (and the nine sentence languages have the same 12 sentences, in `web/data3.js`) (hello, thank you, water, apple, cat, dog, bread, house, sun, book, friend, moon, fish, flower, car, tea). The words were not reviewed by native speakers, so corrections are very welcome. Data lives in `web/data.js` and `web/data2.js`:

    code: ['Name', 'flag emoji', 'BCP-47 voice code', 'word1|word2|...|word16', 'optional romanization, same order']

Run `npm install && npm test` to check that every language is complete and to play every lesson in a headless browser (jsdom). Spoken audio uses the device's built-in speech voices, so some languages may be silent on some devices.

## License

MIT, see `LICENSE`.
