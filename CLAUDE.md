# Project: Freelingo tr -> de

Free, offline-first mobile app that teaches German (target) to Turkish speakers (source).
One app per language pair; this repo is the `tr -> de` pair. Derived from the `tr -> en`
Freelingo app, sharing its architecture but not its content.

## Language-pair terminology (standard)

- Write pairs as `source -> target`: `tr -> de`, `en -> de`, `tr -> zh`.
- In IDs, folders and file names use `source-target`: `tr-de`, `content/tr-de/`.
- SOURCE = interface and explanation language; TARGET = language being taught.
- All pair-specific values live in `langpair.json`. Never hard-code a language name,
  locale, package name or course ID in `src/` (enforced by tests/no-hardcoded-lang.test.ts
  once PROGRESS.md Phase 3 is done).

## Session rules (read every time)

1. At the start of every session read `PROGRESS.md` and `docs/SPEC.md`.
2. Work on exactly ONE unchecked task from `PROGRESS.md` per session.
3. Present a short plan and wait for approval before writing code or documents.
4. Code: tests first, then implementation (TDD).
5. A task is done only when `npm run check` passes.
6. When done: tick it in `PROGRESS.md`, add a one-line Log entry, commit.
7. Ask instead of guessing when the spec is unclear or contradictory.
8. Keep `PROGRESS.md` and the docs up to date; they are the project's memory.

## Git rules

- Commit messages and PR titles/descriptions in English, Conventional Commits:
  `type(scope): summary` with type in feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert|content.
- No AI attribution anywhere: no `Co-Authored-By: Claude`, no "Generated with Claude Code",
  no robot emoji. (`.claude/settings.json` attribution is empty; `.githooks/commit-msg` rejects them.)
- Never `git push` without explicit approval from the owner in the current conversation.
- Never commit secrets: keystores (*.jks, *.keystore), keystore.properties, .env*,
  google-services.json, GoogleService-Info.plist, local.properties. Use the `.example` templates.

## Content rules

- Lesson content is never produced by mechanical/machine translation, and never translated
  from another pair's course (e.g. the `tr -> en` content). It is written for German grammar
  (gender and articles, V2 word order, cases, separable verbs) and for Turkish speakers' typical errors.
- Nouns are written with their article and a capital letter (`der Hund`); item `lex` fields must be filled.
- Every unit is reviewed by a native German speaker before release (docs/content-review-checklist.md).
- External text only from openly licensed sources listed in docs/CONTENT_SOURCES.md.
- Released lesson and item IDs are frozen (content/tr-de/released.json); never rename or delete them.

## Legal and ethical guardrails

- Never decompile, unpack, or inspect Duolingo's (or any other app's) binaries,
  private APIs, or network traffic.
- Never copy another app's code, lesson content, sentences, audio, images,
  mascots, colors-as-brand, names, or logos.
- Research only from public sources and from using apps as a normal user. Cite sources.

## Tech stack / commands

Expo SDK 58 + React Native + TypeScript strict; SQLite on device; Jest + React Native
Testing Library; Maestro for end-to-end flows; on-device TTS (no paid APIs).
Node >= 22.13. The developer machine is Windows: prefer cross-platform npm scripts.

- `npm install` (also enables the repo's git hooks once Phase 5 is done)
- `npm run check` (typecheck + lint + validate:content + tests)
- `npm run content:index` after adding unit/sheet files (Phase 3)
- `npx expo start` · `npm run e2e` (see `e2e/README.md`)

## Code layout

`src/core` logic · `src/data` storage · `src/features` screens · `src/lang/<code>` language
profiles · `src/i18n/<code>` UI strings · `content/<pair>` course JSON.
Small, pure functions for learning logic; no lesson content hard-coded in components.
