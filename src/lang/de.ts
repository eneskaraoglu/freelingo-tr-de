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
  // Nouns used only in the plural ("die Eltern"): no gender.
  pluralOnly: z.literal(true).optional(),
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

const ARTICLE: Record<string, string> = { m: 'der', f: 'die', n: 'das' };

// German item rules (SPEC §9.3, CLAUDE.md "Nouns are written with their
// article and a capital letter"). `lex` has already passed lexSchema.
function checkItem({ text, pos, lex = {} }: { text: string; pos?: string; lex?: Record<string, unknown> }): string[] {
  const problems: string[] = [];
  if (pos === 'noun') {
    const [article, ...rest] = text.split(' ');
    const noun = rest.join(' ');
    if (lex.pluralOnly) {
      if (article !== 'die') problems.push('a plural-only noun starts with "die"');
    } else if (typeof lex.gender !== 'string') {
      problems.push('a noun needs lex.gender');
    } else if (article !== ARTICLE[lex.gender]) {
      problems.push(`a noun starts with its article "${ARTICLE[lex.gender]}" (gender ${lex.gender})`);
    }
    if (noun && noun[0] === noun[0]!.toLocaleLowerCase('de')) {
      problems.push(`a noun is written with a capital: "${article} ${noun[0]!.toLocaleUpperCase('de')}${noun.slice(1)}"`);
    }
    if (!lex.pluralOnly && lex.plural === undefined && !lex.pluralNone) problems.push('a noun needs lex.plural or lex.pluralNone');
    if (typeof lex.plural === 'string' && !lex.plural.startsWith('die ')) problems.push(`lex.plural starts with "die": "die ${lex.plural}"`);
  }
  if (pos === 'verb') {
    if (!lex.present) problems.push('a verb needs lex.present');
    if (!lex.aux) problems.push('a verb needs lex.aux');
    const prefix = lex.separablePrefix;
    if (typeof prefix === 'string' && !text.startsWith(prefix)) problems.push(`a separable verb starts with its prefix "${prefix}"`);
  }
  if (pos === 'preposition' && !lex.governs) problems.push('a preposition needs lex.governs');
  return problems;
}

// German. Answers are normalized lower case; capitals are graded on their
// own (SPEC §6.4 "Capitals").
export const de: LanguageProfile = {
  code: 'de',
  locale: 'de',
  foldLetters: (s) => s.replace(SPECIAL, (c) => STANDARD[c] ?? c),
  looseFoldLetters: (s) => s.replace(SPECIAL, (c) => PLAIN[c] ?? c),
  specialLetters: SPECIAL,
  keyboardLetters: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
  strictWords,
  // Inflection endings: two words that differ only here are never a typo
  // (kleine/kleinen, spielst/spielt).
  strictSuffixes: ['e', 'en', 'er', 'es', 'em', 'n', 's', 'st', 't'],
  // Polite "Sie" and its forms are capitalised but not nouns.
  capitalNouns: { exempt: new Set(['sie', 'ihnen', 'ihr', 'ihre', 'ihren', 'ihrem', 'ihrer', 'ihres']) },
  lexSchema,
  checkItem,
};
