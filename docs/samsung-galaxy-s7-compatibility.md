# Android compatibility

## Supported range and honest limits

- **Native Android app:** Capacitor 7 requires Android API 23 or newer (Android 6.0+). Android 7 (API 24/25) and Android 8 (API 26) are within that range.
- **Older Android WebViews:** the native bundle is transpiled to a Chrome 61 syntax target. This reduces syntax-related failures, but it does not polyfill every browser API or certify every vendor WebView.
- **Web/PWA install:** use an updated Chrome or Android System WebView. Very old browser builds may not support all app features even if the phone itself is capable.
- **Android 5 and older:** not supported by the current Capacitor 7 native setup. Supporting those versions would require a separate legacy native build and additional security and device testing; this project does not claim compatibility with them.
- **Video calls:** camera, microphone, WebRTC, and secure-context requirements vary by browser and device. Lessons and local progress must remain usable when video calls are unavailable.

## Compatibility improvements

- The native bundle targets Chrome 61 syntax.
- CSS includes fallbacks for flexbox gap, aspect ratio, conic-gradient progress rings, and safe-area insets.
- Guest startup does not download the Supabase SDK; it is loaded only when the Account screen is opened.
- Guest lessons and progress remain local-first and do not require account sign-in.
- The service worker caches the app shell for offline reopening.

## Recommended setup for a Galaxy S7

1. Check **Settings → About phone → Software information** to confirm the Android version.
2. Install all available updates for Chrome and Android System WebView from Google Play, if the device offers them.
3. For the easiest test, open the deployed web app in updated Chrome and choose **Add to Home screen**.
4. For a native install, build the Capacitor app from the generated `dist/` bundle. Keep the Android minimum SDK at API 23 or lower (the current Capacitor 7 minimum is API 23).
5. Keep some free storage available. Older devices may reload a browser tab when memory is low.

## Physical-device test checklist

- Launch as Guest while online.
- Close and reopen the app, then confirm saved progress remains.
- Enable airplane mode, reopen the app, and complete a lesson.
- Open Account and confirm the account SDK loads only then.
- Confirm a missing camera/microphone permission or unavailable WebRTC does not prevent lessons from working.
- Test email and Google sign-in only after the Supabase providers and redirect URLs are configured.
- Repeat on the actual device. CI and emulator checks cannot replace physical-device testing.

## Automated checks

The test suite compiles the app's JavaScript and CSS against the Chrome 61 target and checks that the legacy CSS fallbacks, lazy account loading, PWA manifest, and safe service-worker request handling remain present. This catches regressions; it is not a full Android emulator or device test.
