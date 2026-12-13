import type { LanguageProfile } from '../../lang';

const PUNCTUATION = /[.,!?;:"()\-–—]/g;

// SPEC §6.3: the form two answers are compared in. Lowercasing and
// contractions follow the answer's language (src/lang).
// `keepCase` skips lowercasing (and contractions, whose table is lower
// case), for checking capitals word by word (SPEC §6.4).
export function normalizeAnswer(text: string, lang: LanguageProfile, options: { keepCase?: boolean } = {}): string {
  let s = text
    .normalize('NFC')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');
  if (!options.keepCase) s = s.toLocaleLowerCase(lang.locale);

  if (lang.expandContractions && !options.keepCase) s = lang.expandContractions(s);

  return s
    .replace(PUNCTUATION, ' ')
    .replace(/(^|\s)'+|'+(?=\s|$)/g, '$1') // apostrophes only survive inside words
    .replace(/\s+/g, ' ')
    .trim();
}

export const wordsOf = (text: string, lang: LanguageProfile): string[] =>
  normalizeAnswer(text, lang).split(' ').filter(Boolean);
