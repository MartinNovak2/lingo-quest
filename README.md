# Lingo Quest

A game-like language-learning app: short lessons, day streaks, hearts, a 30-second speed round and a fox mascot named Fenn. It has 58 languages and 16 beginner words each. It is a dependency-free static web app (installable as a PWA) that can also be wrapped as an iOS and Android app with Capacitor.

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

Each language has the same 16 words (hello, thank you, water, apple, cat, dog, bread, house, sun, book, friend, moon, fish, flower, car, tea). The words were not reviewed by native speakers, so corrections are very welcome. Data lives in `web/data.js` and `web/data2.js`:

    code: ['Name', 'flag emoji', 'BCP-47 voice code', 'word1|word2|...|word16', 'optional romanization, same order']

Run `npm test` to check that every language is complete. Spoken audio uses the device's built-in speech voices, so some languages may be silent on some devices.

## License

MIT, see `LICENSE`.
