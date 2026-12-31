# Lingo Quest Rust migration

This work is isolated on `feat/rust-native-rewrite`. The production `main` branch,
production Vercel project, and existing Supabase project are not changed.

## Target architecture

- Rust core: progress model, legacy-save import, merge rules, lesson engine, review scheduling and validation.
- Slint UI: native Android interface (minimum Android 8 / API 26) and a WebAssembly preview.
- Existing browser save format: import the current localStorage `lq` JSON before enabling the Rust app for a learner.
- Backend: retain the existing Supabase authentication and sync contract; no schema or data changes are part of this migration.
- Web deployment: keep the current site live while a separate Rust/Wasm preview is developed and tested.

## Migration stages

1. Foundation: Rust workspace, native UI shell, legacy progress import and merge tests.
2. Learning engine: port lesson data and question generation; verify answer acceptance and spaced repetition against the current app.
3. Learner experience: port Learn, Practice, Translation Lab, settings, localization and Fenn.
4. Accounts and sync: port the existing auth/session and progress-event contract without changing Supabase.
5. Platform integration: Android lifecycle, offline storage, text-to-speech, browser/Wasm build and Vercel preview.
6. Compatibility and release: test low-memory devices, migration from existing saves, reconnect/merge, and Android 8+ devices before any production switch.

## Important constraints

Rust can reduce runtime overhead, but does not automatically make an app use less RAM.
The native Rust UI avoids the current full-page WebView approach on Android. The web
Wasm preview uses Slint's canvas renderer and needs separate accessibility testing.
No production deployment or database migration is performed by this branch.
