# Phone compatibility (2016 and newer)

## Goal and realistic limits

Lingo Quest should work on as many phones released from 2016 onward as practical, without relying on a particular manufacturer. The app is web-first, so the lesson experience can run on Android phones and iPhones through a supported browser. Brand names are not used as compatibility rules: Samsung, Apple, Google, Xiaomi/Redmi/POCO, Huawei/Honor, OnePlus, Motorola, Sony, OPPO/Realme/Vivo, Nokia, and other manufacturers are covered by the same browser-and-capability approach.

No honest test can guarantee every model, carrier firmware, browser, or modified operating system. The phone's actual OS version, browser/WebView version, available memory, and permissions matter more than its brand or model year.

## Supported paths

- **Android native app:** this project uses Capacitor 7, whose Android minimum is API 23 (Android 6.0). Most 2016-and-newer Android phones meet or exceed that, but a small number of models launched with older software and may not qualify for the native build.
- **Android browser/PWA:** use the newest Chrome or Android System WebView that the phone can install. This is the preferred fallback when the native minimum is not met. Offline installation and some browser features depend on browser support.
- **iPhone browser/PWA:** use the newest Safari/iOS version available for the device. Add to Home Screen where supported.
- **iOS native app:** Capacitor 7 requires a supported modern iOS version (iOS 13 or newer). A 2016-era iPhone may run a newer compatible iOS release, but check its installed version before building.
- **Very old or unsupported browser engines:** basic lessons may still render, but install prompts, offline caching, audio, sign-in, and video calls may be unavailable. No support is promised for browsers that cannot run the app's JavaScript.

## Compatibility work in this branch

- Transpile the native JavaScript bundle to a Chrome 61 syntax target.
- Keep CSS fallbacks for older flex/grid gap support, video aspect ratio, conic-gradient progress rings, and safe-area insets.
- Do not download the Supabase sign-in SDK during guest startup; load it only when the Account screen is opened.
- Keep lessons and progress local-first so sign-in, camera, microphone, and network availability are not prerequisites for learning.
- Cache the app shell for offline reopening when the browser supports service workers.
- Detect unsupported camera/video features at the point of use rather than blocking the rest of the app.

## Device test checklist

Test at least one real device from each available family and OS generation; emulator/CI checks are not device certification.

1. Open Lingo Quest as a guest and complete a lesson.
2. Close and reopen it; confirm progress remains.
3. Go offline and confirm cached lessons still open (after the first online visit).
4. Open Account; confirm the sign-in library loads only on demand.
5. Check narrow screens, portrait/landscape, and larger text settings.
6. Confirm unavailable camera/microphone/WebRTC only disables video calling, not lessons.
7. Test sign-in only after the Supabase email/Google providers and redirect URLs are configured.

## Automated checks

The test suite compiles JavaScript and CSS for the Chrome 61 target and checks legacy layout fallbacks, lazy account loading, the PWA manifest, and safe service-worker request handling. These are regression checks, not a substitute for testing actual phones.
