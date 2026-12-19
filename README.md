# Freelingo – Learn German (tr -> de)

Free, ad-free, offline-first Android app that teaches German to Turkish speakers.
Short lessons, spaced repetition (FSRS), on-device text-to-speech. No account, no tracking.

> Status: release candidate 1.0.0. The course (Basic + A1: 20 units, 100 lessons, about
> 480 words and phrases, six reference sheets) is written and waits for its native German
> review before the first Google Play release. See `PROGRESS.md`.

## Language-pair architecture

Each language pair is a separate app and repository, built from the same code base.

- `langpair.json` – the only place with pair-specific settings (source/target language,
  package name, TTS locale, app name, DB name).
- `src/i18n/<source>.ts` – interface text in the source language.
- `src/lang/<code>/` – language profiles: answer normalization, typo rules, special
  letters, word metadata schema (e.g. German gender/plural/conjugation).
- `content/<source>-<target>/` – the course: sections, units, lessons, words, reference sheets,
  validated by a zod schema (`npm run validate:content`).

## Getting started

Requirements: Node >= 22.13, JDK 17, Android SDK (for release builds).

1. `npm install` (also enables the repo's git hooks)
2. `npx expo start` and open in Expo Go, or `npm run android`
3. `npm run check`

### Release signing (maintainers only)

1. Create an upload key outside the repo:
   `keytool -genkeypair -v -keystore <path>/upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. Copy `keystore.properties.example` to `keystore.properties` and fill in the path and
   passwords (gitignored). Alternatively set `FREELINGO_TR_DE_UPLOAD_*` in `~/.gradle/gradle.properties`.
3. `npx expo prebuild --platform android --clean`, then `cd android && gradlew bundleRelease`.

See `docs/BUILD.md`.

## Deriving a new language pair (e.g. `en -> de`, `tr -> zh`)

1. Create a new repo from this one (no history needed) and edit `langpair.json`.
2. Add `src/i18n/<source>.ts` if the source language is new (e.g. `en`).
3. Add `src/lang/<target>/` if the target language is new (normalization, typo rules,
   `lex` schema; e.g. zh: hanzi/pinyin/tones, custom tokenizer).
4. Write the course in `content/<source>-<target>/` from scratch for the target language's
   grammar. Never translate another pair's course.
5. `npm run content:index && npm run check`.
6. The pair's two flags and feature graphic text in `store/brand.json` (`npm run store:graphics`), new upload key, new Play Console app, versionCode 1.

Full checklist: `docs/LANG_PAIR.md`.

## License

Code: Apache-2.0 (`LICENSE`). Course content in `content/`: CC BY-SA 4.0 (`content/LICENSE`).
The name "Freelingo", the logo and store graphics are not covered by these licenses
(`TRADEMARKS.md`). Forks must use their own name, icon and package name.
