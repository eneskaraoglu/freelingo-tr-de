// What answer checking needs to know about one language (README "Language-pair
// architecture"). Grading code never names a language; it asks the profile of
// the side the answer is in.
import type { z } from 'zod';

export type LanguageProfile = {
  code: string;
  // Locale for lowercasing (Turkish "I" → "ı", German "ẞ" → "ß").
  locale: string;
  // Runs on the lowercased text before punctuation is removed (SPEC §6.3 step 5).
  expandContractions?: (lower: string) => string;
  // Typing without the language's special letters (SPEC §6.4): folds a
  // normalized answer to plain letters, and `specialLetters` finds the
  // letters it changes, so the feedback can show the right spelling.
  foldLetters?: (normalized: string) => string;
  // A looser folding (German "a" for "ä"), accepted only for a word that
  // is not itself another word of the course ("schon" ≠ "schön").
  looseFoldLetters?: (normalized: string) => string;
  specialLetters?: RegExp;
  // Letters phone keyboards may lack, offered above typing fields (§6.4).
  keyboardLetters?: readonly string[];
  // Learning targets: never accepted as a typo, typed or expected (§6.4).
  strictWords: ReadonlySet<string>;
  // Two words that differ only in their endings, where each ending is one
  // of these or nothing (dog/dogs, spielst/spielt), are never a typo.
  strictSuffixes: readonly string[];
  // Nouns start with a capital (German). Words in `exempt` (lower case: the
  // polite "Sie") are not checked (SPEC §6.4 "Capitals").
  capitalNouns?: { exempt: ReadonlySet<string> };
  // The shape of an item's `lex` word details in this language (content
  // rule 14). Without it, items in this language cannot have `lex`.
  lexSchema?: z.ZodType;
  // The language's own rules for an item of the course (rule 14), e.g. a
  // German noun starts with its article. Returns the problems found.
  checkItem?: (item: { text: string; pos?: string; lex?: Record<string, unknown> }) => string[];
};

// The two languages of a course: `source` explains, `target` is taught.
export type PairLanguages = { source: LanguageProfile; target: LanguageProfile };
export type LangSide = keyof PairLanguages;
