import type { LanguageProfile, PairLanguages } from '../../lang';
import { answerSide } from '../content/direction';
import type { Exercise } from '../content/schema';
import { editDistance } from './editDistance';
import { normalizeAnswer } from './normalize';
import type { GradeOutcome } from './types';

type TypeAnswer = Extract<Exercise, { type: 'typeAnswer' }>;
// Every word the course teaches, per side, normalized (content/courseWords.ts).
export type CourseWords = { source: ReadonlySet<string>; target: ReadonlySet<string> };

// SPEC §6.4 constants.
const MIN_TYPO_WORD_LENGTH = 5;
const MAX_TYPO_WORDS = 2;

const specialLetterCount = (s: string, lang: LanguageProfile) =>
  lang.specialLetters ? (s.match(lang.specialLetters)?.length ?? 0) : 0;

// Do the two words differ only in their endings, each one of the language's
// strict endings or none (dog/dogs, kleine/kleinen, spielst/spielt)?
function differsOnlyInEnding(a: string, b: string, lang: LanguageProfile): boolean {
  const endings = ['', ...lang.strictSuffixes];
  return endings.some(
    (ea) =>
      a.endsWith(ea) &&
      endings.some((eb) => ea !== eb && b.endsWith(eb) && a.length > ea.length && a.slice(0, a.length - ea.length) === b.slice(0, b.length - eb.length)),
  );
}

// Is `typed` an acceptable typo of `expected` (both normalized)? The
// language's learning targets (strict words and endings) never are (§6.4).
function isTypo(typed: string, expected: string, lang: LanguageProfile, knownWords: ReadonlySet<string>): boolean {
  if (lang.strictWords.has(typed) || lang.strictWords.has(expected)) return false;
  if (differsOnlyInEnding(typed, expected, lang)) return false;
  if ([...expected].length < MIN_TYPO_WORD_LENGTH) return false;
  const fold = lang.foldLetters ?? ((s: string) => s);
  if (knownWords.has(typed) || knownWords.has(fold(typed))) return false; // another real word, e.g. horse/house
  return editDistance(fold(typed), fold(expected)) <= 1;
}

// Same word typed without the language's special letters (§6.4)?
function isLetterFix(typed: string, expected: string, lang: LanguageProfile, knownWords: ReadonlySet<string>): boolean {
  if (lang.foldLetters && lang.foldLetters(typed) === lang.foldLetters(expected)) return true;
  const loose = lang.looseFoldLetters;
  return !!loose && loose(typed) === loose(expected) && !knownWords.has(typed);
}

// Words of `answer` that must start with a capital (not a sentence's first
// word, not an exempt word) but were typed in lower case (SPEC §6.4).
function lowerCaseNouns(answer: string, typedText: string, lang: LanguageProfile, firstWordStartsSentence: boolean): string[] {
  if (!lang.capitalNouns) return [];
  const { exempt } = lang.capitalNouns;
  const expected = answer
    .split(/(?<=[.!?:])\s+/)
    .flatMap((sentence, s) => normalizeAnswer(sentence, lang, { keepCase: true }).split(' ').map((word, i) => ({ word, starts: i === 0 && (s > 0 || firstWordStartsSentence) })));
  const typed = normalizeAnswer(typedText, lang, { keepCase: true }).split(' ');
  if (typed.length !== expected.length) return [];
  const isUpper = (c: string) => c !== c.toLocaleLowerCase(lang.locale);
  return expected
    .filter(({ word, starts }, i) => !starts && isUpper(word[0] ?? '') && !exempt.has(word.toLocaleLowerCase(lang.locale)) && !isUpper(typed[i]?.[0] ?? ''))
    .map(({ word }) => word);
}

export function gradeTypeAnswer(
  exercise: TypeAnswer,
  typedText: string,
  options: { courseWords: CourseWords; usedHint: boolean; languages: PairLanguages; firstWordStartsSentence?: boolean },
): GradeOutcome {
  const outcome = gradeWords(exercise, typedText, options);
  if (outcome.result === 'wrong') return outcome;
  const lang = options.languages[answerSide(exercise.direction)];
  const answer = outcome.fixedAnswer ?? outcome.matchedAnswer ?? '';
  const caseWords = lowerCaseNouns(answer, typedText, lang, options.firstWordStartsSentence ?? true);
  const { matchedAnswer: _matched, ...rest } = outcome;
  if (!caseWords.length) return rest;
  return { ...rest, caseWords, ...(exercise.caseStrict ? { result: 'wrong' } : {}) };
}

// Letters, words and typos (SPEC §6.3, §6.4), before capitals.
function gradeWords(
  exercise: TypeAnswer,
  typedText: string,
  options: { courseWords: CourseWords; usedHint: boolean; languages: PairLanguages },
): GradeOutcome & { matchedAnswer?: string } {
  const side = answerSide(exercise.direction);
  const lang = options.languages[side];
  const base = { usedHint: options.usedHint, correctAnswer: exercise.answers[0], answerLang: lang.code };
  const typed = normalizeAnswer(typedText, lang);
  if (!typed) return { ...base, result: 'wrong' };

  const accepted = exercise.answers.map((original) => ({ original, norm: normalizeAnswer(original, lang) }));
  const exact = accepted.find((a) => a.norm === typed);
  if (exact) return { ...base, result: 'correct', matchedAnswer: exact.original };

  // Word by word against each accepted answer with as many words: missing
  // special letters are fixed silently, other differences must be typos;
  // the answer needing the fewest typos wins.
  const knownWords = options.courseWords[side];
  const typedWords = typed.split(' ');
  let best: { original: string; norm: string; typoWords: string[]; letterFixes: number } | null = null;
  for (const a of accepted) {
    const expectedWords = a.norm.split(' ');
    if (expectedWords.length !== typedWords.length) continue;
    const typoWords: string[] = [];
    let letterFixes = 0;
    let ok = true;
    expectedWords.forEach((expected, i) => {
      const t = typedWords[i]!;
      if (t === expected) return;
      if (isLetterFix(t, expected, lang, knownWords)) letterFixes++;
      else if (isTypo(t, expected, lang, knownWords)) typoWords.push(expected);
      else ok = false;
    });
    if (ok && typoWords.length <= MAX_TYPO_WORDS && (!best || typoWords.length < best.typoWords.length)) {
      best = { ...a, typoWords, letterFixes };
    }
  }
  if (best && best.typoWords.length === 0) return { ...base, result: 'correct', asciiFallback: true, matchedAnswer: best.original };
  if (best) {
    return {
      ...base,
      result: 'correctWithTypo',
      fixedAnswer: best.original,
      typoWords: best.typoWords,
      ...(best.letterFixes > 0 || specialLetterCount(best.norm, lang) > specialLetterCount(typed, lang) ? { asciiFallback: true } : {}),
    };
  }
  return { ...base, result: 'wrong' };
}
