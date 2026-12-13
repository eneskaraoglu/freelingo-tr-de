# Progress

Current phase: **Phase 6 – German A1 course**

Rule: one task per session. Tick the box, add a log line, commit.

The `tr -> en` reference app is `D:\CODE-BASE\MOBIL\codeek-lang` (read only). Its
`docs/SPEC.md` was copied as a starting point and still describes `tr -> en`; it is
adapted to `tr -> de` in the tasks below.

## Phase 1 – Bootstrap
- [x] Copy the tracked files of the `tr -> en` code base (no history, no build output), drop its course content, phase docs, phone checks, store screenshots and English-only scripts; add LICENSE, TRADEMARKS.md, langpair.json, `.example` templates, CLAUDE.md, README.md

Known state after Phase 1: `content/en-tr/` is gone, so `src/data/bundledContent.ts`,
`validate:content` and the tests that load the bundled course fail until Phase 3.

## Phase 2 – Pair identity
- [x] `app.json` → `app.config.ts` reading `langpair.json` (name, slug, `com.freelingo.tr.de`, brand color), version 1.0.0, versionCode 1; `package.json` name/version
- [x] `plugins/withReleaseSigning.js` reads `keystore.properties` or `<signingPropertyPrefix>_*`; DB name and privacy URL from `langpair.json`; `release-tests/phone-smoke.yaml` appId
- [x] Rewrite `docs/BUILD.md` and `docs/RELEASE.md` for this app (placeholder key path, no `tr -> en` release history)

## Phase 3 – Language-pair abstraction
- [x] `src/config/langPair.ts` (zod-validated `langpair.json`)
- [x] UI strings to `src/i18n/tr.ts` with a target-language name table (no "İngilizce" literals)
- [x] Language profiles `src/lang/{tr,en,de}`; grading takes `source`/`target` instead of `'en'`/`'tr'`
- [x] Neutral content fields: `direction: toSource|toTarget`, matchPairs/sheet `{ target, source }`; item `forms` and `lex` (validated per target profile)
- [x] `npm run content:index` generates the static content imports from `course.json`; validation fails when it is stale
- [x] Move tests to a neutral fixture course (also `releaseUpgrade.test.ts` and the `tr -> en` release SQL fixtures in `src/data/__tests__/releases/`); `tests/no-hardcoded-lang.test.ts`
- [x] Adapt `docs/SPEC.md` to `tr -> de` (content dir, grading, TTS) and add `docs/LANG_PAIR.md`

## Phase 4 – German answer checking and TTS
- [x] German profile: ae/oe/ue/ss → ä/ö/ü/ß accepted with a note; umlaut-less typo only when not another course word; strict words (articles, kein-, possessives, pronouns); inflection-suffix rule
- [x] Capitalisation: `correctWithCase` for lower-case nouns, `caseStrict` exercises
- [x] German content rules in `validate:content`: nouns have `lex.gender`, start with the matching article and a capital, have `plural` or `pluralNone`; verbs have `present` and `aux`; separable verbs start with their prefix; prepositions have `governs`
- [x] Special-letter bar (ä ö ü ß Ä Ö Ü) above typing inputs
- [x] `speakTarget()` with `ttsLocale` (voice of the exact locale first, then of another country of the language)
- [x] Voice status check and "German voice missing" card with Android TTS settings intents; listenTap skipped while no voice

## Phase 5 – Git protections
- [x] `package.json` `prepare` → `git config core.hooksPath .githooks`; tests for `.githooks/rules.js`
- [x] CI: `validate:content`, commit-message lint, gitleaks
- [x] `.claude/settings.json`: empty attribution, ask before `git push`, deny reading keystore/env files

## Phase 6 – German A1 course
Owner answers needed first: word/sentence sources (open question 5), Perfekt in A1 (6), native reviewer (7).
- [ ] Review the interface texts that describe the course for German: Settings `contentNote` (who reviews the content), the sheets hint ("düzensiz fiiller, zamanlar, edatlar")
- [ ] `docs/curriculum-tr-de-a1.md`: sections, ~20 units, can-do goals, grammar, word lists, Turkish speakers' typical errors
- [ ] Units, one per session (`content: …`), each passing `validate:content` and sent for review (u01 "Hallo!" is a draft written for the first phone test; it still needs the curriculum fit and the native review)
- [ ] Adapt or drop `scripts/import-tatoeba.ts` (English–Turkish pairs) for German–Turkish sentences (depends on open question 5)
- [ ] Reference sheets (articles and cases, verb conjugation, separable verbs, question words, pronouns, numbers)

## Phase 7 – Brand, store and first release
Owner answer needed first: privacy policy location (open question 8).
- [ ] Icons, splash, feature graphic (done: German flag badge on the icon, "Almanca öğren" on the feature graphic) and listing for "Freelingo: Almanca Öğren" (`store/listing.md` still has the `tr -> en` texts, contact and privacy URL); new phone screenshots
- [ ] New upload key outside the repo; privacy policy page
- [ ] First signed AAB 1.0.0 (versionCode 1), phone smoke test; Play Console upload is the owner's step

## Log

- 2026-12-13 – Bootstrap – Plan approved by the owner (no Firebase/AdMob/IAP; code Apache-2.0, content CC BY-SA 4.0; launcher name "Freelingo", store title "Freelingo: Almanca Öğren"; repo `freelingo-tr-de`). Tracked files of the `tr -> en` code base exported with `git archive` (no `.git`, `android/`, `node_modules`, `release/`); removed `content/en-tr/`, phase docs, phone checks, store screenshots, the CEFR-J wordlist and lesson-draft scripts; added LICENSE, `content/LICENSE`, TRADEMARKS.md, `langpair.json`, `.example` templates, `.githooks/` (not enabled yet), CLAUDE.md, README.md and this file. Tests that need the bundled course fail until Phase 3.
- 2026-12-13 – app.config.ts – `app.json` replaced by `app.config.ts`, which takes name, slug, package (`com.freelingo.tr.de`, also the iOS bundle ID) and brand color (adaptive icon, splash) from `langpair.json` and the version from `package.json`; versionCode 1, version 1.0.0; npm package renamed `freelingo-tr-de`; `eas.json` reads versions locally. `npx expo config` resolves it. appConfig tests: 9. The current icons are still the `tr -> en` blue ones on the new teal background until Phase 7; `docs/BUILD.md` still says `app.json` until its rewrite in this phase. 3 suites (513 tests pass) still fail on the missing `content/en-tr/` until Phase 3.
- 2026-12-13 – Signing and pair values – `withReleaseSigning` reads `keystore.properties` (repo root, storeFile absolute or relative to the root) first, then `FREELINGO_TR_DE_UPLOAD_*` from `langpair.json`'s prefix; never the `tr -> en` `FREELINGO_UPLOAD_*` key. Checked with `expo prebuild` and `gradlew :app:signingReport` against a throwaway key: keystore.properties → signed, -P properties → signed, neither → unsigned; generated `build.gradle` has `com.freelingo.tr.de`, versionCode 1. DB file (`freelingo-tr-de.db`) and privacy URL come from `langpair.json`; `release-tests/phone-smoke.yaml` targets `com.freelingo.tr.de`. New tests: plugin (5), pairIdentity (2). 520 tests pass; the 3 suites on the missing `content/en-tr/` still fail until Phase 3.
- 2026-12-13 – Build and release docs – `docs/BUILD.md` rewritten for this app: own upload key per pair (placeholder folder, no real path), `keystore.properties` or `FREELINGO_TR_DE_UPLOAD_*`, `signingReport` check, version in `package.json` and `VERSION_CODE` in `app.config.ts`. `docs/RELEASE.md`: facts for `com.freelingo.tr.de` 1.0.0, Play Console steps, app content answers, update rules with `content/tr-de/released.json`, the listing rules learned from the `tr -> en` review; no `tr -> en` release history. Phase 2 done.
- 2026-12-13 – langPair config – `src/config/langPair.ts` validates `langpair.json` with zod (ISO 639 codes, source ≠ target, `pairId` = source-target, Android package ID, TTS locale of the target language, store title ≤ 30, slug, `.db` name, #RRGGBB, https privacy URL, Gradle property prefix) and exports the typed `langPair`; `expoDb.ts` and the Settings privacy link use it. `app.config.ts` and the signing plugin keep reading the JSON directly (Expo's config loader cannot load other TS files); a broken file fails `npm run check` and app start. 15 new tests, 535 pass; the 3 suites on the missing `content/en-tr/` still fail.
- 2026-12-13 – i18n – `src/features/strings.ts` moved to `src/i18n/tr.ts` as `trStrings({ appName, targetLang })`; the target language's name comes from a Turkish name table (`de`: Almanca/Almancası, `en`: İngilizce/İngilizcesi), so the welcome tagline, "…hangisi?", "Bunu … yaz" and two reminder messages say Almanca; app name and reminder title from `langpair.json`. `src/i18n/index.ts` picks the catalog by `sourceLang` and exports `t`; 34 imports updated; UI tests read pair-dependent texts from `t`. The `'en-tr'`/`'tr-en'` keys stay until the neutral-direction task. 6 new tests, 541 pass; the 3 suites on the missing `content/en-tr/` still fail.
- 2026-12-13 – Language profiles – `src/lang/{tr,en,de}` hold what answer checking needs per language: lowercasing locale, contractions (en, moved from `normalize.ts`), letter folding (tr), strict words and endings (en: articles, he/she/it, -s/-es); `de` is a skeleton until Phase 4. `buildCourse` resolves `course.languages` from the course's `fromLang`/`toLang`, and normalization, typing, fill-in, tiles, hints, course words, sheet drills and the validator take profiles by side (`source`/`target`) through `core/content/direction.ts`, the only place that still reads `'en-tr'`/`'tr-en'`. Exercise `grade` gets the course's languages from `SessionPlayer`. Grading tests pass the tr/en profiles explicitly with unchanged expectations; 9 new profile tests, 550 pass; the 3 suites on the missing `content/en-tr/` still fail.
- 2026-12-13 – Neutral content fields – `direction` is `toTarget`/`toSource` (was `tr-en`/`en-tr`; `core/content/direction.ts`, also the i18n keys); matchPairs pairs, match state (`selectedTarget`/`selectedSource`), lesson mistakes and sheet examples use `target`/`source`; course.json names `sourceLang`/`targetLang` (any ISO 639 code). Validator rule 13: both languages need a profile and, in `validate:content`, must match `langpair.json`; rule 14: item `lex` is checked against the target profile's `lexSchema` (German: gender, plural, present tense, stem change, aux, Partizip II, separable prefix, governed case). Items may list `forms`, which count as course words for the typo check. 8 new tests, 556 pass; the 3 suites on the missing `content/en-tr/` still fail.
- 2026-12-13 – content:index – `npm run content:index` writes `src/data/generated/contentIndex.ts` (course, items, released, sheets, units of `content/<pairId>/`) and a test fails when it is stale; `bundledContent.ts`, the content tests, `review-export` and `snapshot-release` follow `langpair.json`. Started `content/tr-de/` with course.json, 18 items and a draft unit 1 (3 learn lessons + unit review, written for German, not translated) so the app runs; `released.json` is empty, so the release-upgrade test waits for the first Play release and the `tr -> en` SQL fixtures are gone. `npm run check` passes for the first time (88 suites, 567 tests).
- 2026-12-13 – speakTarget – speech uses `langPair.ttsLocale` (`de-DE`) instead of a fixed `en-US`; `pickVoice` falls back to another country's voice of the language (`de-AT`, `de-CH`). The missing-voice card is split into its own task.
- 2026-12-13 – Icon badge – owner chose design B of four drafts: a round black-red-gold badge at the bottom right of the speech bubble (the part of the mark that changes per pair); the themed icon shows it as a striped disc. Re-rendered the app icons, splash, Play icon and feature graphic (tagline now "Kısa derslerle Almanca öğren") with `store/render-graphics.ts`.
- 2026-12-13 – Neutral fixture and no-hardcoded-lang – the test course's ID is `test` (was `en-tr`, 250 uses in tests and SQL samples); it still declares tr -> en, so grading is tested with a second language besides the app's German. New `tests/no-hardcoded-lang.test.ts` scans `src/` code outside `src/lang`, `src/i18n`, `src/config/langPair.ts` and generated files (comments ignored) for pair/course IDs, locales, language codes and names and the package name; it found `credits.ts` (`localeCompare` 'en' → default locale) and the Tatoeba ref message. Comments that said English/Turkish now say target/source. 673 tests pass.
- 2026-12-13 – SPEC and LANG_PAIR – owner answered the open questions: all sentences original (no Tatoeba, no CEFR-J), Perfekt in A1's last section, privacy page on this repo's GitHub Pages, first release Basic + A1 (~20 units). SPEC rewritten where it was English-specific: course and decisions (§2), course map (§4.2), German answer rules (§6.3–6.4: ae/oe/ue/ss, umlaut-less only when not another word, strict articles/kein-/possessives/pronouns and endings, noun capitals), German examples and rules 13–14 in §9. New `docs/LANG_PAIR.md` (making another pair's app); `CONTENT_SOURCES.md` lists no datasets.
- 2026-12-13 – German answer checking – `src/lang/de.ts`: ae/oe/ue/ss for ä/ö/ü/ß are right with a notice; plain a/o/u (`looseFoldLetters`) only when the typed word is not another course word (schon/schön); strict words = articles, kein-, possessives with endings, personal pronouns; strict endings -e -en -er -es -em -n -s -st -t, now compared as "differ only in endings" (spielst/spielt, Kinder/Kinden). `gradeTypeAnswer` checks word by word (letter fixes, then typos); the notice names the answer's language ("Almanca harflerle: …"). 8 new tests, 681 pass.
- 2026-12-13 – Capitals – the German profile has `capitalNouns` (polite Sie/Ihnen/Ihr exempt); a typed answer keeps its result and gets `caseWords` ("İsimler büyük harfle başlar: Morgen" in the feedback) when a noun is typed in lower case, except a sentence's first word; `caseStrict: true` on typeAnswer/fillBlank makes it wrong. Implemented as a flag, not a new result, so ratings, XP and accuracy are unchanged (SPEC §6.4 updated). 7 new tests.
- 2026-12-13 – German content rules – profiles may define `checkItem`; the German one requires nouns with the article of their gender, a capital and a plural (`die …`) or `pluralNone` (`pluralOnly` for die Eltern), verbs with `present` and `aux`, separable verbs starting with their prefix, prepositions with `governs`. The validator reports them under rule 14 (`lex`). 7 new tests.
- 2026-12-13 – Special-letter bar – profiles may list `keyboardLetters` (German: ä ö ü ß Ä Ö Ü); the new `features/ui/AnswerInput` puts them above the text field of typeAnswer and typed fillBlank, typing at the cursor (`insertText`), 48 dp keys labelled "ö harfini ekle". Not shown for Turkish answers. 5 new tests.
- 2026-12-13 – Voice missing card – `voiceStatus` (ok / missing / unknown; an empty voice list is unknown, so no false alarm); AppRoot checks the target voice on start and whenever the app returns to the front and exposes `voiceMissing`; lessons and practice then skip listenTap like "Şimdi dinleyemiyorum", and the path shows "Almanca ses yüklü değil" with "Ses ayarlarını aç" (Android TTS settings intent, app settings as fallback). 7 new tests. Phase 4 done.
- 2026-12-13 – Git hooks on – `npm install` runs `scripts/install-hooks.js` (`git config core.hooksPath .githooks`, skipped outside a git checkout); the hooks are committed as executable; `tests/githooks.test.ts` covers the Conventional Commits header, AI attribution, git comment lines and the forbidden files. Hooks are active in this checkout from this commit on.
- 2026-12-13 – CI – `.github/workflows/ci.yml` checks out the full history and adds: commit messages of the push/PR range with the hook rules (`scripts/check-commits.js`), gitleaks (`gitleaks/gitleaks-action@v2`), `npm run validate:content`. Locally all 20 commits pass the message rules and gitleaks (Docker) finds no leaks. 8 new tests.
- 2026-12-13 – Claude settings – `.claude/settings.json` has empty `attribution` (commit, pr), asks before `git push`, and denies reading `.env*`, `keystore.properties`, `*.jks`, `*.keystore` and Firebase configs; `tests/claude-settings.test.ts` guards it. Phase 5 done.
