import { z } from 'zod';

import type { LanguageProfile } from './types';

const Form = z.string().min(1);

// German word details on an item (plan §1.4). Every field is optional here;
// which fields a noun, verb or preposition needs is a German content rule
// (PROGRESS.md Phase 4).
const lexSchema = z.strictObject({
  // Nouns: grammatical gender and plural ("die Hunde"), or no plural.
  gender: z.enum(['m', 'f', 'n']).optional(),
  plural: Form.optional(),
  pluralNone: z.literal(true).optional(),
  // Verbs: present tense for the six persons, stem change ("e>i", "a>ä"),
  // auxiliary for the Perfekt, past participle, separable prefix ("auf").
  present: z.strictObject({ ich: Form, du: Form, er: Form, wir: Form, ihr: Form, sie: Form }).optional(),
  stemChange: z.string().regex(/^[a-zäöü]+>[a-zäöü]+$/).optional(),
  aux: z.enum(['haben', 'sein']).optional(),
  partizip2: Form.optional(),
  separablePrefix: Form.optional(),
  // Prepositions: the case they take; "wechsel" = accusative or dative.
  governs: z.enum(['akk', 'dat', 'gen', 'wechsel']).optional(),
});

// SPEC §6.4: the standard spellings without special letters are always
// right; plain a/o/u only when they do not make another course word.
const STANDARD: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };
const PLAIN: Record<string, string> = { ä: 'a', ö: 'o', ü: 'u', ß: 'ss' };
const SPECIAL = /[äöüß]/g;

// Learning targets for Turkish speakers (no gender, articles or case
// endings in Turkish): never accepted as a typo (SPEC §6.4).
const ARTICLES = ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines'];
const KEIN = ['kein', 'keine', 'keinen', 'keinem', 'keiner', 'keines'];
const POSSESSIVE_STEMS = ['mein', 'dein', 'sein', 'ihr', 'unser', 'euer', 'eur'];
const POSSESSIVE_ENDINGS = ['', 'e', 'en', 'em', 'er', 'es'];
const PRONOUNS = ['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'mich', 'dich', 'ihn', 'uns', 'euch', 'mir', 'dir', 'ihm', 'ihnen'];
const strictWords = new Set([
  ...ARTICLES,
  ...KEIN,
  ...POSSESSIVE_STEMS.flatMap((stem) => POSSESSIVE_ENDINGS.map((ending) => stem + ending)),
  ...PRONOUNS,
]);

// German. Answers are normalized lower case; capitals are graded on their
// own (SPEC §6.4 "Capitals").
export const de: LanguageProfile = {
  code: 'de',
  locale: 'de',
  foldLetters: (s) => s.replace(SPECIAL, (c) => STANDARD[c] ?? c),
  looseFoldLetters: (s) => s.replace(SPECIAL, (c) => PLAIN[c] ?? c),
  specialLetters: SPECIAL,
  strictWords,
  // Inflection endings: two words that differ only here are never a typo
  // (kleine/kleinen, spielst/spielt).
  strictSuffixes: ['e', 'en', 'er', 'es', 'em', 'n', 's', 'st', 't'],
  // Polite "Sie" and its forms are capitalised but not nouns.
  capitalNouns: { exempt: new Set(['sie', 'ihnen', 'ihr', 'ihre', 'ihren', 'ihrem', 'ihrer', 'ihres']) },
  lexSchema,
};
