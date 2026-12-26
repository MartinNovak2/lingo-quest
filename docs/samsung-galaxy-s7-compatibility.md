# Samsung Galaxy S7 compatibility

## Compatibility target

The web app is built as a local-first PWA and as a Capacitor Android app. The mobile bundle is transpiled to Chrome 61 syntax for older Android WebViews. Capacitor 7 supports Android API 23 and newer; a Galaxy S7 running its official Android 8.x firmware (API 26) is within that range.

Actual performance and camera behavior still depend on the exact S7 variant, Android/WebView updates, available storage, and permissions. This document is a compatibility target, not a claim that a physical S7 has been tested.

## Low-memory startup improvement

- The Supabase JavaScript SDK is no longer downloaded during guest startup.
- It is loaded only when the user opens Account and requests account functionality.
- Guest lessons remain local-first and do not need the account SDK or a network connection to start.

## Recommended use on the S7

1. Install all available Android system, Chrome, and Android System WebView updates for the device.
2. Open the deployed app in an up-to-date Chrome browser, then use Add to Home screen.
3. For the native Android build, use the generated Capacitor dist bundle and install a build whose minimum Android SDK is no higher than API 26.
4. Keep some free device storage and close unused apps if the browser reloads under memory pressure.
5. Test camera/microphone permissions separately before relying on Video Call.

## Physical-device test checklist

- First launch as Guest while online.
- Relaunch in airplane mode and complete a lesson.
- Confirm XP and lesson progress survive closing/reopening the app.
- Open Account and confirm the SDK loads only at that point.
- Test email sign-in and Google sign-in after the Supabase providers and redirect URLs are configured.
- Test video call permissions and WebRTC separately.
- Repeat on the actual Galaxy S7; emulator/build checks do not replace device testing.