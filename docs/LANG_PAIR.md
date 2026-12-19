# Making the app for another language pair

Every Freelingo language pair is a separate app with its own repository,
package, store listing and upload key: `freelingo-tr-de` (this one),
`freelingo-tr-en`, later perhaps `freelingo-en-de` or `freelingo-tr-zh`.
The code is the same; a new pair changes **parameters and content only**.

Terms: pairs are written `source -> target` (`tr -> de`). In IDs, folders
and file names they are `source-target` (`tr-de`). The SOURCE language is
the interface and explanation language; the TARGET language is taught.

## Where the pair lives

| What | Where | Changes for a new pair? |
|---|---|---|
| Pair identity (package, names, TTS locale, database, colour, privacy URL, signing prefix) | `langpair.json`, validated by `src/config/langPair.ts` | Always |
| How a language is normalised and graded (letters, strict words, word details) | `src/lang/<code>.ts`, registered in `src/lang/index.ts` | Only for a language without a profile yet |
| Interface text | `src/i18n/<source>.ts`, registered in `src/i18n/index.ts`; target language names in its `LANGUAGE_NAMES` | New source language: a whole catalog. New target language: one row in `LANGUAGE_NAMES` |
| Course | `content/<pairId>/` | Always, written from scratch for the target language |
| Bundled imports of the course | `src/data/generated/contentIndex.ts` (`npm run content:index`) | Regenerated |
| Icon flags and store graphics | `store/brand.json` (two flags, feature graphic text); `npm run store:graphics` writes `store/graphics/` and the PNGs | Always |
| Store listing, privacy page | `store/listing.md`, the page at `privacyPolicyUrl` | Always |
| Upload key | outside the repository (`docs/BUILD.md`) | Always a new key |

Nothing else names a language: `tests/no-hardcoded-lang.test.ts` fails if
code in `src/` outside `src/lang`, `src/i18n` and `src/config/langPair.ts`
contains a pair or course ID, a locale, a language code or name, or the
package name.

## Steps

1. **New repository.** Create `freelingo-<source>-<target>` and copy the
   tracked files of this one without history:
   `git archive HEAD | tar -x -C <new folder>`. Never copy `.git`,
   `node_modules`, `android/`, keys or `.env` files. Then delete
   `content/<old pair>/`, `src/data/generated/`, the old `docs/curriculum-*`
   file and `store/screenshots/`, and reset `PROGRESS.md`.
2. **`langpair.json`.** Fill every field; `npm test` reports a wrong value
   with the field name:

   | Field | Example | Rule |
   |---|---|---|
   | `sourceLang`, `targetLang` | `tr`, `de` | ISO 639 codes, different |
   | `pairId` | `tr-de` | `<source>-<target>` |
   | `packageName` | `com.freelingo.tr.de` | Android application ID; never changes after the first release |
   | `ttsLocale` | `de-DE` | a locale of the target language |
   | `appName` | `Freelingo` | launcher name |
   | `storeTitle` | `Freelingo: Almanca Öğren` | at most 30 characters |
   | `slug`, `dbName` | `freelingo-tr-de`, `freelingo-tr-de.db` | lower case; the database file never changes after release |
   | `brandColor` | `#1A6FD8` | splash and adaptive icon background (the icon art's blue) |
   | `privacyPolicyUrl` | `https://…/privacy/` | https |
   | `signingPropertyPrefix` | `FREELINGO_TR_DE_UPLOAD` | Gradle property and environment prefix of the upload key |

3. **Language profiles.** If the source or target language has no file in
   `src/lang/`, add one (`LanguageProfile` in `src/lang/types.ts`):
   `locale` for lowercasing, `foldLetters` for letters learners may type
   without their marks, `strictWords` and `strictSuffixes` that are never
   accepted as typos, `expandContractions` if the language has them, and a
   `lexSchema` (zod) for word details. Write its tests first in
   `src/lang/__tests__/profiles.test.ts`, then register it in
   `src/lang/index.ts`.
4. **Interface text.** For a new source language add
   `src/i18n/<source>.ts` with the same shape as `tr.ts` (the type
   `Strings` checks it) and register it in `src/i18n/index.ts`. For a new
   target language add its name to the catalog's `LANGUAGE_NAMES`.
5. **Course.** Write `content/<pairId>/course.json` (`id` = `pairId`,
   `sourceLang`, `targetLang`), `items.json`, `released.json`
   (`{ "releases": [] }`) and the unit files, following `docs/SPEC.md` §9 and
   CLAUDE.md's content rules: no machine translation, nothing translated
   from another pair's course. Then `npm run content:index` and
   `npm run validate:content`.
6. **Graphics.** Every Freelingo app has the same mark (bubble, F, spark,
   blue `#1A6FD8`) with two flags at its bottom right: the source language's,
   small and behind, and the target language's, large and in front. Set
   them and the feature graphic's text in `store/brand.json`, then run
   `npm run store:graphics` (Chrome and ffmpeg). A language without a flag
   yet gets one in `store/graphics/flags.ts` (colour and monochrome) and
   `LANGUAGE_FLAGS` in `store/graphics/build.ts`; keep these files and
   `store/render-graphics.ts` identical in every Freelingo app.
   `store/__tests__/graphics.test.ts` fails when the sources in
   `store/graphics/` are stale or the flags do not match the pair.
7. **Release set-up.** New upload key and its `keystore.properties` or
   `<signingPropertyPrefix>_*` variables (`docs/BUILD.md`), privacy page,
   `store/listing.md`, phone screenshots (`docs/RELEASE.md`).
8. **Check.** `npm run check` must pass, then run the app on a phone
   (`npx expo start --android`) and do the release smoke test.
