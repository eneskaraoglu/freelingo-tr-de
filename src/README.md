# Source layout

- `core/` – pure learning logic (spaced repetition, grading, XP, streak,
  content schema). No React, no storage. Fully unit tested.
- `data/` – on-device storage (SQLite) and content loading.
- `features/` – screens, one folder per screen or flow (SPEC §8).

Tests sit next to the code in `__tests__/` folders (root-level tooling
tests live in `tests/`).
