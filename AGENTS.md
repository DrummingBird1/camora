# Camora

Single source of truth for any AI agent working in this repository (Claude, Codex, Copilot, Cursor, Gemini, ChatGPT, Grok, OpenCode). `CLAUDE.md` only imports this file. Keep it self-contained: do not point to files outside the repository.

<!-- BEGIN core-rules v2 (generated from the shared core-rules.md; do not edit by hand) -->

## Core rules (apply to every agent)

- Read this file first. If `HANDOFF.local.md` or `NOTES.local.md` exist next to it, read them too (local only, not in git).
- Never push, force-push or create remotes unless the owner explicitly asks. Work on a branch named `agent/<tool>-<topic>`; merge to `main` only through a pull request.
- Never commit or print secrets (`.env`, keys, tokens). Keep personal paths, emails and private repo names out of tracked files.
- Package managers: JavaScript uses the one the repo's lockfile shows (`npm` for `package-lock.json`, otherwise `pnpm`), Python uses `uv`. Do not switch without being asked.
- Dev servers listen on `127.0.0.1` only, unless the owner asks otherwise.
- Do not delete or overwrite user data. Move it to an archive folder or ask first, and do a dry run before bulk changes.
- Make the smallest change that solves the task. Run this project's own check and test commands (see Run and Test in this file) and say what you ran and what you could not verify.
- If you have no access to the repository (a chat-only agent), return a unified diff or complete files, and list what the owner should verify.

<!-- END core-rules -->

## Purpose

Camora is an Android app that turns a phone into a small video hub for your own cameras. It watches, records and re-streams RTSP/ONVIF IP cameras and USB HDMI capture cards (UVC), with motion alerts, and serves the live video to browsers, DLNA TVs, Chromecast and players such as VLC. No account, no ads, no analytics. License: Apache-2.0.

## Type

- Android app in Kotlin with Jetpack Compose, one Gradle module (`:app`), Gradle Kotlin DSL and a version catalog (`gradle/libs.versions.toml`).
- minSdk 26, targetSdk 36, compileSdk 37.1, Java/Kotlin target 17. The Gradle wrapper pins the Gradle version.
- Two flavors: `full` (adds Chromecast through Google Play services) and `foss` (no Google code, for F-Droid). Shared code goes in `app/src/main`; only the Chromecast code lives in `app/src/full`, with a stub in `app/src/foss`.
- The application id is `app.ipcamhub`. Do not change it: it identifies the installed app and its data.
- Helper tools in `tools/` are dependency-free Node scripts (Node 18+) plus one Python script that needs ffmpeg. The website in `site/` is generated from `assets/brand/` and `docs/PRIVACY.md`.
- Before changing code, read `docs/DEVELOPMENT.md` (conventions, decisions already made, gotchas, capture card facts).
- Layout: `app/` (the app), `docs/` (architecture, development, testing, release, privacy), `tools/` (i18n, brand, readme, dev tools), `site/` (website), `fastlane/` (store metadata), `assets/` (brand and store graphics).

## Run

- Needs JDK 17 or newer and the Android SDK platform 37.1. `local.properties` (git-ignored) points to the SDK.
- Build a debug APK: `./gradlew assembleDebug` (use `gradlew.bat` on Windows). Output: `app/build/outputs/apk/<flavor>/debug/app-<flavor>-debug.apk`.
- Install on a device or emulator: `adb install -r app/build/outputs/apk/full/debug/app-full-debug.apk`.
- Test without real cameras: `docs/TESTING.md` explains the fake RTSP camera (`tools/dev/rtsp-test-server.js`), seeding cameras into a debug build and measuring streams.
- Generated files: `res/values*/strings.xml` and `locales_config.xml` come from `tools/i18n/catalog.js` (run `node tools/i18n/build.js`). Never edit the generated XML by hand.
- Release builds, signing and the tag-driven GitHub release are described in `docs/RELEASE.md`. Signing keys and `keystore.properties` never go into git.

## Test

- Unit tests, lint and a debug build (what CI runs): `./gradlew testFullDebugUnitTest testFossDebugUnitTest lintFullDebug lintFossDebug assembleDebug`.
- The unit tests cover pure logic only (fMP4/HLS packaging, Annex B, ONVIF/DLNA/UPnP parsing, retention, motion detection, encode parameters). Add a test with every change to those areas.
- Video, audio, networking and app-lifecycle changes also need a check on a phone or emulator (see `docs/TESTING.md`). Say what you tested and what you could not.
- Not verified in this file: the commands above were taken from `CONTRIBUTING.md`, `docs/TESTING.md` and the CI workflow, not run while writing it.

## Rules

- The owner works in Hebrew: reply in Hebrew unless asked otherwise. Code, comments and docs stay in English.
- All user-visible text goes into `tools/i18n/catalog.js` for every language (English, Hebrew, Arabic, Russian, Spanish, French, German, Portuguese), then run `node tools/i18n/build.js`.
- Media3 is held at 1.8.0 on purpose (newer versions broke lip-sync); see `docs/TESTING.md` before bumping it.
- Anything that exposes the app to the internet is opt-in with a clear warning. Never add code that sends media to, or controls, a device the user did not set up.
- Do not cast to or control TVs or Chromecasts you were not told to use, and do not turn on remote access (UPnP) on a real router without approval.
- Never put stream addresses with their `?k=` key, camera passwords, keystores or `local.properties` into commits, issues or logs.
- Branches: `feat/...` or `fix/...` from `main`; keep a change small and focused and describe what changed, why, and what you could not test.
- Keep `CHANGELOG.md` and the privacy text in `docs/PRIVACY.md` in step with user-visible behavior. The README exists in several languages under `docs/readme/`; all of them are generated by `node tools/readme/readme.js`, so edit its template.

## Do not

- Do not commit `.env`, keys, tokens, keystores or other secrets.
- Do not add large binaries (archives, video, audio, executables) to git; decide on LFS or external storage first. Release APKs belong on GitHub Releases, never in the tree.
- Do not push or create a remote without the owner's explicit approval.

## State

- Public repository, default branch `main`, licensed Apache-2.0. Releases are tag-driven (`v<versionName>`), see `docs/RELEASE.md`. Do not tag, release or publish without the owner's go-ahead.

## Handoff

- Recent changes, unpushed work and open items are kept in `HANDOFF.local.md` next to this file. It is git-excluded and exists only on the owner's machine: read it when it is there, and do not copy its content into tracked files.
